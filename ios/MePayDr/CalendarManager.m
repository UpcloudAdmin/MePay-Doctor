#import "CalendarManager.h"
#import <EventKit/EventKit.h>
#import <UIKit/UIKit.h>

@implementation CalendarManager

RCT_EXPORT_MODULE();

+ (BOOL)requiresMainQueueSetup {
    return NO;
}

- (void)requestPermissionWithStore:(EKEventStore *)store completion:(void (^)(BOOL granted, NSError *error))completion {
    EKAuthorizationStatus status = [EKEventStore authorizationStatusForEntityType:EKEntityTypeEvent];
    if (@available(iOS 17.0, *)) {
        if (status == EKAuthorizationStatusFullAccess) {
            completion(YES, nil);
            return;
        }
        if (status == EKAuthorizationStatusDenied || status == EKAuthorizationStatusRestricted) {
            completion(NO, nil);
            return;
        }
        [store requestFullAccessToEventsWithCompletion:^(BOOL granted, NSError * _Nullable error) {
            dispatch_async(dispatch_get_main_queue(), ^{
                completion(granted, error);
            });
        }];
    } else {
        if (status == EKAuthorizationStatusAuthorized) {
            completion(YES, nil);
            return;
        }
        if (status == EKAuthorizationStatusDenied || status == EKAuthorizationStatusRestricted) {
            completion(NO, nil);
            return;
        }
        [store requestAccessToEntityType:EKEntityTypeEvent completion:^(BOOL granted, NSError * _Nullable error) {
            dispatch_async(dispatch_get_main_queue(), ^{
                completion(granted, error);
            });
        }];
    }
}

RCT_EXPORT_METHOD(requestCalendarPermission:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
    EKEventStore *store = [[EKEventStore alloc] init];
    [self requestPermissionWithStore:store completion:^(BOOL granted, NSError *error) {
        if (error) {
            reject(@"permission_error", error.localizedDescription, error);
        } else {
            resolve(@(granted));
        }
    }];
}

RCT_EXPORT_METHOD(syncEventsToCalendar:(NSArray *)events
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
    EKEventStore *store = [[EKEventStore alloc] init];
    [self requestPermissionWithStore:store completion:^(BOOL granted, NSError *error) {
        if (!granted || error) {
            reject(@"permission_denied", @"Calendar access was not granted by the user", error);
            return;
        }

        // Determine target calendar
        EKCalendar *targetCalendar = nil;
        NSArray<EKCalendar *> *calendars = [store calendarsForEntityType:EKEntityTypeEvent];

        // 1. Try to find existing "MePay Doctor" or "MePay Doctor Appointments" that allows edits
        for (EKCalendar *cal in calendars) {
            if (([cal.title isEqualToString:@"MePay Doctor"] || [cal.title isEqualToString:@"MePay Doctor Appointments"]) && cal.allowsContentModifications) {
                targetCalendar = cal;
                break;
            }
        }

        // 2. Use user's default calendar for new events if modifiable (most reliable & visible on iPhone)
        if (!targetCalendar && store.defaultCalendarForNewEvents && store.defaultCalendarForNewEvents.allowsContentModifications) {
            targetCalendar = store.defaultCalendarForNewEvents;
        }

        // 3. Fallback to any modifiable calendar in the store
        if (!targetCalendar) {
            for (EKCalendar *cal in calendars) {
                if (cal.allowsContentModifications) {
                    targetCalendar = cal;
                    break;
                }
            }
        }

        // 4. If none found, attempt to create "MePay Doctor" calendar
        if (!targetCalendar) {
            EKCalendar *newCal = [EKCalendar calendarForEntityType:EKEntityTypeEvent eventStore:store];
            newCal.title = @"MePay Doctor";

            EKSource *targetSource = nil;
            if (store.defaultCalendarForNewEvents && store.defaultCalendarForNewEvents.source) {
                targetSource = store.defaultCalendarForNewEvents.source;
            }
            if (!targetSource) {
                for (EKSource *source in store.sources) {
                    if (source.sourceType == EKSourceTypeCalDAV && [source.title.lowercaseString containsString:@"icloud"]) {
                        targetSource = source;
                        break;
                    }
                }
            }
            if (!targetSource) {
                for (EKSource *source in store.sources) {
                    if (source.sourceType == EKSourceTypeLocal) {
                        targetSource = source;
                        break;
                    }
                }
            }
            if (!targetSource && store.sources.count > 0) {
                targetSource = store.sources.firstObject;
            }

            if (targetSource) {
                newCal.source = targetSource;
                NSError *calErr = nil;
                if ([store saveCalendar:newCal commit:YES error:&calErr] && !calErr) {
                    targetCalendar = newCal;
                }
            }
        }

        if (!targetCalendar) {
            reject(@"calendar_error", @"Could not find or create a writable calendar in Apple Calendar", nil);
            return;
        }

        NSInteger syncedCount = 0;
        NSISO8601DateFormatter *isoWithFrac = [[NSISO8601DateFormatter alloc] init];
        isoWithFrac.formatOptions = NSISO8601DateFormatWithInternetDateTime | NSISO8601DateFormatWithFractionalSeconds;

        NSISO8601DateFormatter *isoNoFrac = [[NSISO8601DateFormatter alloc] init];
        isoNoFrac.formatOptions = NSISO8601DateFormatWithInternetDateTime;

        NSLocale *posixLocale = [[NSLocale alloc] initWithLocaleIdentifier:@"en_US_POSIX"];
        NSArray<NSString *> *dateFormats = @[
            @"yyyy-MM-dd'T'HH:mm:ss.SSSZ",
            @"yyyy-MM-dd'T'HH:mm:ss.SSS'Z'",
            @"yyyy-MM-dd'T'HH:mm:ssZ",
            @"yyyy-MM-dd'T'HH:mm:ss'Z'",
            @"yyyy-MM-dd'T'HH:mm:ss",
            @"yyyy-MM-dd'T'HH:mm",
            @"yyyy-MM-dd HH:mm:ss",
            @"yyyy-MM-dd HH:mm",
            @"yyyy-MM-dd"
        ];
        NSMutableArray<NSDateFormatter *> *formatters = [NSMutableArray array];
        for (NSString *fmt in dateFormats) {
            NSDateFormatter *df = [[NSDateFormatter alloc] init];
            [df setDateFormat:fmt];
            [df setLocale:posixLocale];
            [df setTimeZone:[NSTimeZone localTimeZone]];
            [formatters addObject:df];
        }

        NSDate *(^parseDate)(id, id) = ^NSDate *(id dateVal, id timestampVal) {
            if (timestampVal && [timestampVal isKindOfClass:[NSNumber class]]) {
                double val = [timestampVal doubleValue];
                if (val > 10000000000.0) {
                    return [NSDate dateWithTimeIntervalSince1970:val / 1000.0];
                } else if (val > 0) {
                    return [NSDate dateWithTimeIntervalSince1970:val];
                }
            }
            if (dateVal && [dateVal isKindOfClass:[NSNumber class]]) {
                double val = [dateVal doubleValue];
                if (val > 10000000000.0) {
                    return [NSDate dateWithTimeIntervalSince1970:val / 1000.0];
                } else if (val > 0) {
                    return [NSDate dateWithTimeIntervalSince1970:val];
                }
            }
            if (dateVal && [dateVal isKindOfClass:[NSString class]]) {
                NSString *str = (NSString *)dateVal;
                NSDate *d = [isoWithFrac dateFromString:str];
                if (d) return d;
                d = [isoNoFrac dateFromString:str];
                if (d) return d;
                for (NSDateFormatter *df in formatters) {
                    d = [df dateFromString:str];
                    if (d) return d;
                }
            }
            return nil;
        };

        for (NSDictionary *dict in events) {
            if (![dict isKindOfClass:[NSDictionary class]]) continue;

            NSString *title = dict[@"title"] ?: @"MePay Doctor Consultation";
            NSString *location = dict[@"location"];
            NSString *notes = dict[@"description"] ?: dict[@"notes"];
            id startVal = dict[@"startDate"];
            id endVal = dict[@"endDate"];
            id startTimestamp = dict[@"startTimestamp"];
            id endTimestamp = dict[@"endTimestamp"];
            NSString *dateVal = dict[@"date"];
            NSString *fromVal = dict[@"fromTime"];
            NSString *toVal = dict[@"toTime"];

            if (!startVal && dateVal && [dateVal isKindOfClass:[NSString class]]) {
                NSString *fromStr = (fromVal && [fromVal isKindOfClass:[NSString class]] && fromVal.length > 0) ? fromVal : @"09:00:00";
                startVal = [NSString stringWithFormat:@"%@T%@", dateVal, fromStr];
            }
            if (!endVal && dateVal && [dateVal isKindOfClass:[NSString class]]) {
                NSString *toStr = (toVal && [toVal isKindOfClass:[NSString class]] && toVal.length > 0) ? toVal : @"10:00:00";
                endVal = [NSString stringWithFormat:@"%@T%@", dateVal, toStr];
            }

            NSDate *startDate = parseDate(startVal, startTimestamp);
            NSDate *endDate = parseDate(endVal, endTimestamp);

            if (!startDate) {
                continue;
            }
            if (!endDate || [endDate compare:startDate] != NSOrderedDescending) {
                endDate = [startDate dateByAddingTimeInterval:1800]; // 30 min default
            }

            // Check if duplicate event exists in target calendar within +/- 2 minutes
            NSPredicate *pred = [store predicateForEventsWithStartDate:[startDate dateByAddingTimeInterval:-120]
                                                               endDate:[endDate dateByAddingTimeInterval:120]
                                                             calendars:@[targetCalendar]];
            NSArray<EKEvent *> *existing = [store eventsMatchingPredicate:pred];
            EKEvent *event = nil;
            for (EKEvent *e in existing) {
                if ([e.title isEqualToString:title]) {
                    event = e;
                    break;
                }
            }

            if (!event) {
                event = [EKEvent eventWithEventStore:store];
                event.calendar = targetCalendar;
            }

            event.title = title;
            event.startDate = startDate;
            event.endDate = endDate;
            if (location && [location isKindOfClass:[NSString class]] && location.length > 0) {
                event.location = location;
            }
            if (notes && [notes isKindOfClass:[NSString class]] && notes.length > 0) {
                event.notes = notes;
            }

            // Set 15-minute reminder alarm for the doctor
            EKAlarm *alarm = [EKAlarm alarmWithRelativeOffset:-900];
            event.alarms = @[alarm];

            NSError *saveError = nil;
            [store saveEvent:event span:EKSpanThisEvent commit:NO error:&saveError];
            if (!saveError) {
                syncedCount++;
            }
        }

        NSError *commitError = nil;
        [store commit:&commitError];

        if (commitError) {
            reject(@"commit_error", commitError.localizedDescription, commitError);
        } else {
            resolve(@{
                @"success": @YES,
                @"syncedCount": @(syncedCount),
                @"calendarName": targetCalendar.title ?: @"Apple Calendar"
            });
        }
    }];
}

RCT_EXPORT_METHOD(exportICSToFiles:(NSString *)icsString
                  filename:(NSString *)filename
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
    dispatch_async(dispatch_get_main_queue(), ^{
        NSString *name = (filename && filename.length > 0) ? filename : @"MePay_Doctor_Schedule.ics";
        if (![name hasSuffix:@".ics"]) {
            name = [name stringByAppendingString:@".ics"];
        }

        NSString *tempPath = [NSTemporaryDirectory() stringByAppendingPathComponent:name];
        NSError *writeError = nil;
        BOOL written = [icsString writeToFile:tempPath atomically:YES encoding:NSUTF8StringEncoding error:&writeError];
        if (!written || writeError) {
            reject(@"file_error", @"Failed to write calendar file", writeError);
            return;
        }

        NSURL *fileURL = [NSURL fileURLWithPath:tempPath];
        UIActivityViewController *activityVC = [[UIActivityViewController alloc] initWithActivityItems:@[fileURL] applicationActivities:nil];

        UIViewController *rootVC = [UIApplication sharedApplication].delegate.window.rootViewController;
        while (rootVC.presentedViewController) {
            rootVC = rootVC.presentedViewController;
        }

        if (UI_USER_INTERFACE_IDIOM() == UIUserInterfaceIdiomPad) {
            activityVC.popoverPresentationController.sourceView = rootVC.view;
            activityVC.popoverPresentationController.sourceRect = CGRectMake(rootVC.view.bounds.size.width / 2, rootVC.view.bounds.size.height / 2, 0, 0);
            activityVC.popoverPresentationController.permittedArrowDirections = 0;
        }

        [rootVC presentViewController:activityVC animated:YES completion:^{
            resolve(@{@"success": @YES, @"filePath": tempPath});
        }];
    });
}

@end
