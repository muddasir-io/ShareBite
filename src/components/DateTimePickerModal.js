import React, { useState, useMemo, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Shadows } from '../constants/theme';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MINUTES = ['00', '15', '30', '45'];

function parseDateString(value) {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    const [y, m, d] = value.trim().split('-').map(Number);
    const parsed = new Date(y, m - 1, d);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return new Date();
}

function formatDateYMD(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function CalendarPickerModal({ visible, value, onSelect, onClose, title = 'Select Date' }) {
  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const initialDate = useMemo(() => parseDateString(value), [value]);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const [selectedDate, setSelectedDate] = useState(value || formatDateYMD(today));

  useEffect(() => {
    if (visible) {
      const d = parseDateString(value);
      setViewYear(d.getFullYear());
      setViewMonth(d.getMonth());
      setSelectedDate(value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : formatDateYMD(today));
    }
  }, [visible, value, today]);

  const cells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const list = [];
    for (let i = 0; i < firstDay; i += 1) list.push(null);
    for (let day = 1; day <= daysInMonth; day += 1) {
      list.push(new Date(viewYear, viewMonth, day));
    }
    while (list.length % 7 !== 0) list.push(null);
    return list;
  }, [viewYear, viewMonth]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const confirm = () => {
    onSelect(selectedDate);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <View style={styles.titleBadge}>
              <Ionicons name="calendar" size={18} color={Colors.primaryGreen} />
              <Text style={styles.modalTitle}>{title}</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={Colors.muted} />
            </TouchableOpacity>
          </View>

          <View style={styles.monthNav}>
            <TouchableOpacity onPress={goPrevMonth} style={styles.navBtn}>
              <Ionicons name="chevron-back" size={20} color={Colors.ink} />
            </TouchableOpacity>
            <Text style={styles.monthTitle}>{MONTHS[viewMonth]} {viewYear}</Text>
            <TouchableOpacity onPress={goNextMonth} style={styles.navBtn}>
              <Ionicons name="chevron-forward" size={20} color={Colors.ink} />
            </TouchableOpacity>
          </View>

          <View style={styles.weekRow}>
            {WEEKDAYS.map((day) => (
              <Text key={day} style={styles.weekLabel}>{day}</Text>
            ))}
          </View>

          <View style={styles.grid}>
            {cells.map((dateObj, idx) => {
              if (!dateObj) return <View key={`empty-${idx}`} style={styles.dayCell} />;
              const ymd = formatDateYMD(dateObj);
              const isPast = dateObj < today;
              const isSelected = ymd === selectedDate;
              const isToday = ymd === formatDateYMD(today);

              return (
                <TouchableOpacity
                  key={ymd}
                  disabled={isPast}
                  onPress={() => setSelectedDate(ymd)}
                  style={[
                    styles.dayCell,
                    isToday && !isSelected && styles.todayCell,
                    isSelected && styles.selectedDayCell,
                    isPast && styles.pastDayCell,
                  ]}
                >
                  <Text
                    style={[
                      styles.dayText,
                      isToday && !isSelected && styles.todayText,
                      isSelected && styles.selectedDayText,
                      isPast && styles.pastDayText,
                    ]}
                  >
                    {dateObj.getDate()}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.footerRow}>
            <TouchableOpacity onPress={onClose} style={styles.cancelBtn}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={confirm} style={styles.confirmBtn}>
              <Text style={styles.confirmText}>Use {selectedDate}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function TimePickerModal({ visible, value, onSelect, onClose, title = 'Select Time' }) {
  const parseTime = (str) => {
    if (typeof str === 'string' && /^\d{1,2}:\d{2}$/.test(str.trim())) {
      const [h24, m] = str.trim().split(':').map(Number);
      const isPM = h24 >= 12;
      const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
      const snappedMin = MINUTES.reduce((prev, curr) =>
        Math.abs(Number(curr) - m) < Math.abs(Number(prev) - m) ? curr : prev
      );
      return { hour: h12, minute: snappedMin, period: isPM ? 'PM' : 'AM' };
    }
    return { hour: 5, minute: '00', period: 'PM' };
  };

  const [hour, setHour] = useState(5);
  const [minute, setMinute] = useState('00');
  const [period, setPeriod] = useState('PM');

  useEffect(() => {
    if (visible) {
      const parsed = parseTime(value);
      setHour(parsed.hour);
      setMinute(parsed.minute);
      setPeriod(parsed.period);
    }
  }, [visible, value]);

  const to24Hour = () => {
    let h24 = hour % 12;
    if (period === 'PM') h24 += 12;
    return `${String(h24).padStart(2, '0')}:${minute}`;
  };

  const confirm = () => {
    onSelect(to24Hour());
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <View style={styles.titleBadge}>
              <Ionicons name="time" size={18} color={Colors.orange} />
              <Text style={styles.modalTitle}>{title}</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={Colors.muted} />
            </TouchableOpacity>
          </View>

          <View style={styles.timeDisplayBox}>
            <Text style={styles.timeDisplayText}>{hour}:{minute}</Text>
            <View style={styles.periodToggle}>
              {['AM', 'PM'].map((p) => (
                <TouchableOpacity
                  key={p}
                  onPress={() => setPeriod(p)}
                  style={[styles.periodBtn, period === p && styles.periodBtnActive]}
                >
                  <Text style={[styles.periodText, period === p && styles.periodTextActive]}>{p}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <Text style={styles.subLabel}>Hour</Text>
          <View style={styles.chipsGrid}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((h) => (
              <TouchableOpacity
                key={h}
                onPress={() => setHour(h)}
                style={[styles.chip, hour === h && styles.chipActive]}
              >
                <Text style={[styles.chipText, hour === h && styles.chipTextActive]}>{h}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.subLabel}>Minute</Text>
          <View style={styles.minuteRow}>
            {MINUTES.map((m) => (
              <TouchableOpacity
                key={m}
                onPress={() => setMinute(m)}
                style={[styles.minChip, minute === m && styles.chipActive]}
              >
                <Text style={[styles.chipText, minute === m && styles.chipTextActive]}>:{m}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.footerRow}>
            <TouchableOpacity onPress={onClose} style={styles.cancelBtn}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={confirm} style={styles.confirmBtn}>
              <Text style={styles.confirmText}>Set {hour}:{minute} {period}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'center', alignItems: 'center', padding: Spacing.base },
  card: { width: '100%', maxWidth: 380, backgroundColor: Colors.white, borderRadius: BorderRadius.md, padding: Spacing.base, ...Shadows.card },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.md },
  titleBadge: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  modalTitle: { fontSize: 17, fontWeight: '700', color: Colors.ink },
  closeBtn: { padding: 4 },
  monthNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: Colors.pale, borderRadius: BorderRadius.sm, padding: 8, marginBottom: Spacing.sm },
  navBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: Colors.white, justifyContent: 'center', alignItems: 'center' },
  monthTitle: { fontSize: 15, fontWeight: '700', color: Colors.ink },
  weekRow: { flexDirection: 'row', marginBottom: 4 },
  weekLabel: { flex: 1, textAlign: 'center', fontSize: 12, fontWeight: '600', color: Colors.muted, paddingVertical: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: { width: '14.285%', aspectRatio: 1, justifyContent: 'center', alignItems: 'center', borderRadius: 10 },
  todayCell: { borderWidth: 1.5, borderColor: Colors.orange },
  selectedDayCell: { backgroundColor: Colors.primaryGreen },
  pastDayCell: { opacity: 0.35 },
  dayText: { fontSize: 14, fontWeight: '500', color: Colors.ink },
  todayText: { color: Colors.orange, fontWeight: '700' },
  selectedDayText: { color: Colors.white, fontWeight: '700' },
  pastDayText: { color: Colors.muted },
  timeDisplayBox: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: Colors.pale, borderRadius: BorderRadius.sm, paddingHorizontal: Spacing.base, paddingVertical: 12, marginBottom: Spacing.md },
  timeDisplayText: { fontSize: 28, fontWeight: '700', color: Colors.primaryGreen },
  periodToggle: { flexDirection: 'row', backgroundColor: Colors.white, borderRadius: BorderRadius.sm, padding: 3, borderWidth: 1, borderColor: Colors.line },
  periodBtn: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 6 },
  periodBtnActive: { backgroundColor: Colors.orange },
  periodText: { fontSize: 13, fontWeight: '700', color: Colors.muted },
  periodTextActive: { color: Colors.white },
  subLabel: { fontSize: 13, fontWeight: '600', color: Colors.muted, marginBottom: 6, marginTop: 4 },
  chipsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: Spacing.sm },
  chip: { width: '14.5%', paddingVertical: 8, borderRadius: 8, backgroundColor: Colors.background, alignItems: 'center', borderWidth: 1, borderColor: Colors.line },
  minuteRow: { flexDirection: 'row', gap: 8, marginBottom: Spacing.md },
  minChip: { flex: 1, paddingVertical: 10, borderRadius: 8, backgroundColor: Colors.background, alignItems: 'center', borderWidth: 1, borderColor: Colors.line },
  chipActive: { backgroundColor: Colors.primaryGreen, borderColor: Colors.primaryGreen },
  chipText: { fontSize: 14, fontWeight: '600', color: Colors.ink },
  chipTextActive: { color: Colors.white },
  footerRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: Spacing.md },
  cancelBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: BorderRadius.sm, backgroundColor: Colors.background },
  cancelText: { fontSize: 14, fontWeight: '600', color: Colors.muted },
  confirmBtn: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: BorderRadius.sm, backgroundColor: Colors.primaryGreen },
  confirmText: { fontSize: 14, fontWeight: '700', color: Colors.white },
});
