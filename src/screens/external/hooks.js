import { StyleSheet, Text, View } from 'react-native';
import React from 'react';

function padMonthStart(monthData) {
  if (!monthData || monthData.length === 0) return monthData;
  const firstDate = new Date(monthData[0].date + 'T12:00:00');
  const emptySlotsCount = firstDate.getDay();

  const emptySlots = Array.from({ length: emptySlotsCount }, (_, index) => ({
    day: null,
    date: null,
    dayOfWeek: null,
  }));

  return emptySlots.concat(monthData);
}

function padMonthEnd(monthData) {
  const lastDayOfWeek = monthData[monthData?.length - 1]?.day;
  const emptySlotsCount = (6 - lastDayOfWeek + 7) % 7;

  const emptySlots = Array.from({ length: emptySlotsCount }, (_, index) => ({
    day: null,
    date: null,
    dayOfWeek: null,
  }));

  return monthData?.concat(emptySlots);
}
export const useYearData = () => {
  const DAY = ['Sunday', 'M', 'T', 'W', 'T', 'F', 'Saturday'];
  const MONTH = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  const getMonthData = () => {
    const month = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const firstDay = new Date(currentYear, month, 1);
    const lastDay = new Date(currentYear, month + 1, 0);
    let monthData = {
      month: month + 1,
      year: currentYear,
      dates: [],
    };

    const pad = n => String(n).padStart(2, '0');
    for (let day = firstDay.getDate(); day <= lastDay.getDate(); day++) {
      const currentDate = new Date(currentYear, month, day, 12, 0, 0);
      monthData.dates.push({
        day: day,
        date: `${currentYear}-${pad(month + 1)}-${pad(day)}`, // Format as 'YYYY-MM-DD'
        dayOfWeek: currentDate.toLocaleDateString('en-US', {
          weekday: 'long',
        }),
      });
    }
    const paddedMonth = padMonthStart(monthData?.dates);

    monthData = {
      ...monthData,
      dates: paddedMonth,
    };

    return monthData;
  };

  const getNextTenYearData = (startYear, numYears) => {
    const allYearsData = [];
    for (let i = 0; i < numYears; i++) {
      const currentYear = startYear + i;
      const monthsData = [];

      monthsData.push({
        month: 'dummy',
        year: currentYear,
        dates: Array(30).fill(null),
      });

      for (let month = 0; month < 12; month++) {
        const firstDay = new Date(currentYear, month, 1);
        const lastDay = new Date(currentYear, month + 1, 0);

        const monthData = {
          month: month + 1,
          year: currentYear,
          dates: [],
        };

        const pad = n => String(n).padStart(2, '0');
        for (let day = firstDay.getDate(); day <= lastDay.getDate(); day++) {
          const currentDate = new Date(currentYear, month, day, 12, 0, 0);
          monthData.dates.push({
            day: day,
            date: `${currentYear}-${pad(month + 1)}-${pad(day)}`, // Format as 'YYYY-MM-DD'
            dayOfWeek: currentDate.toLocaleDateString('en-US', {
              weekday: 'long',
            }),
          });
        }
        const paddedMonth = padMonthStart(monthData?.dates);

        monthsData.push({
          ...monthData,
          dates: paddedMonth,
        });
      }
      monthsData.push({
        month: 'dummy',
        year: currentYear + 1,
        dates: Array(30).fill(null),
      });

      allYearsData.push({ year: currentYear, months: monthsData });
    }

    return allYearsData;
  };

  const startYear = new Date().getFullYear();
  const numYears = 15;
  const allYearsData = getNextTenYearData(startYear, numYears);
  const monthData = getMonthData();

  return { allYearsData, DAY, MONTH, monthData };
};
