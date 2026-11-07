import { appColors } from './appColors';

/**
 * Returns the header/accent color based on the current time of day.
 * - Morning (5:00 AM - 11:59 AM): #8B7156
 * - Afternoon (12:00 PM - 5:30 PM): #8A5D36
 * - Evening/Night (5:31 PM - 4:59 AM): #291E17
 */
export const getTimeBasedHeaderColor = () => {
  const date = new Date();
  const currentHour = date.getHours();
  const currentMinutes = date.getMinutes();
  const timeInMinutes = currentHour * 60 + currentMinutes;

  // Morning (5:00 AM - 11:59 AM): #8B7156
  if (timeInMinutes >= 5 * 60 && timeInMinutes < 12 * 60) {
    return '#8B7156';
  }
  // Afternoon (12:00 PM - 5:30 PM): #8A5D36
  if (timeInMinutes >= 12 * 60 && timeInMinutes <= 17 * 60 + 30) {
    return '#8A5D36';
  }
  // Evening / Night (5:31 PM - 4:59 AM): #291E17
  return '#291E17';
};
