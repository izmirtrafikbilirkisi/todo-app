import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  FlatList, ActivityIndicator, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase, Todo } from '../lib/supabase';
import { colors, radius, spacing } from '../theme';

type Filter = 'all' | 'active' | 'completed';

type Props = {
  userEmail: string;
  userId: string;
};

export default function TodoScreen({ userEmail, userId }: Props) {
  const [todos, setTodos]     = useState<Todo[]>([]);
  const [text, setText]       = useState('');
  const [filter, setFilter]   = useState<Filter>('all');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding]   = useState(false);
  const [error, setError]     = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('todos')
      .select('*')
      .order('created_at', { ascending: true });
    setLoading(false);
    if (error) { setError('Yüklenemedi: ' + error.message); return; }
    setError(null);
    setTodos((data ?? []) as Todo[]);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function addTodo() {
    const value = text.trim();
    if (!value) return;
    setAdding(true);
    const { data, error } = await supabase
      .from('todos')
      .insert({ text: value, completed: false, user_id: userId })
      .select()
      .single();
    setAdding(false);
    if (error) { setError('Eklenemedi: ' + error.message); return; }
    setError(null);
    setTodos((prev) => [...prev, data as Todo]);
    setText('');
  }

  async function toggle(todo: Todo) {
    const next = !todo.completed;
    setTodos((prev) => prev.map((t) => t.id === todo.id ? { ...t, completed: next } : t));
    const { error } = await supabase.from('todos').update({ completed: next }).eq('id', todo.id);
    if (error) {
      setError('Güncellenemedi: ' + error.message);
      setTodos((prev) => prev.map((t) => t.id === todo.id ? { ...t, completed: !next } : t));
    }
  }

  async function remove(todo: Todo) {
    setTodos((prev) => prev.filter((t) => t.id !== todo.id));
    const { error } = await supabase.from('todos').delete().eq('id', todo.id);
    if (error) {
      setError('Silinemedi: ' + error.message);
      load();
    }
  }

  async function clearCompleted() {
    const ids = todos.filter((t) => t.completed).map((t) => t.id);
    if (!ids.length) return;
    setTodos((prev) => prev.filter((t) => !t.completed));
    const { error } = await supabase.from('todos').delete().in('id', ids);
    if (error) { setError('Silinemedi: ' + error.message); load(); }
  }

  function confirmLogout() {
    Alert.alert('Çıkış', 'Çıkmak istediğinizden emin misiniz?', [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Çıkış', style: 'destructive', onPress: () => supabase.auth.signOut() },
    ]);
  }

  const visible = todos.filter((t) => {
    if (filter === 'active')    return !t.completed;
    if (filter === 'completed') return  t.completed;
    return true;
  });
  const activeCount = todos.filter((t) => !t.completed).length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.container}>
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={styles.headerTitle}>Yapılacaklar</Text>
              <Text style={styles.headerEmail}>{userEmail}</Text>
            </View>
            <TouchableOpacity style={styles.logoutBtn} onPress={confirmLogout}>
              <Text style={styles.logoutText}>Çıkış</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.body}>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                placeholder="Yeni görev ekle..."
                value={text}
                onChangeText={setText}
                editable={!adding}
                onSubmitEditing={addTodo}
                placeholderTextColor={colors.subtle}
                maxLength={120}
              />
              <TouchableOpacity
                style={[styles.addBtn, adding && styles.addBtnDisabled]}
                onPress={addTodo}
                disabled={adding}
              >
                {adding
                  ? <ActivityIndicator color="#fff" size="small" />
                  : <Text style={styles.addBtnText}>Ekle</Text>}
              </TouchableOpacity>
            </View>

            {error && (
              <View style={styles.alertError}>
                <Text style={styles.alertErrorText}>{error}</Text>
              </View>
            )}

            <View style={styles.filters}>
              {(['all', 'active', 'completed'] as Filter[]).map((f) => (
                <TouchableOpacity
                  key={f}
                  style={[styles.chip, filter === f && styles.chipActive]}
                  onPress={() => setFilter(f)}
                >
                  <Text style={[styles.chipText, filter === f && styles.chipTextActive]}>
                    {f === 'all' ? 'Tümü' : f === 'active' ? 'Bekleyen' : 'Tamamlanan'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {loading
              ? <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xl }} />
              : (
                <FlatList
                  data={visible}
                  keyExtractor={(t) => String(t.id)}
                  contentContainerStyle={visible.length === 0 ? styles.emptyWrap : undefined}
                  ListEmptyComponent={<Text style={styles.empty}>Görev yok</Text>}
                  renderItem={({ item }) => (
                    <View style={[styles.todoItem, item.completed && styles.todoItemDone]}>
                      <TouchableOpacity onPress={() => toggle(item)} style={styles.checkbox}>
                        <View style={[styles.checkBox, item.completed && styles.checkBoxChecked]}>
                          {item.completed && <Text style={styles.checkMark}>✓</Text>}
                        </View>
                      </TouchableOpacity>
                      <Text style={[styles.todoText, item.completed && styles.todoTextDone]}>
                        {item.text}
                      </Text>
                      <TouchableOpacity onPress={() => remove(item)} style={styles.delBtn}>
                        <Text style={styles.delBtnText}>✕</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                  ItemSeparatorComponent={() => <View style={{ height: 9 }} />}
                  showsVerticalScrollIndicator={false}
                />
              )}

            <View style={styles.footer}>
              <Text style={styles.footerCount}>{activeCount} görev kaldı</Text>
              <TouchableOpacity onPress={clearCompleted}>
                <Text style={styles.footerClear}>Tamamlananları sil</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1 },
  header:       { backgroundColor: colors.primary, padding: spacing.lg, flexDirection: 'row', alignItems: 'center' },
  headerTitle:  { color: '#fff', fontSize: 20, fontWeight: '700' },
  headerEmail:  { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 2 },
  logoutBtn:    { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 14, paddingVertical: 7, borderRadius: radius.sm, borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)' },
  logoutText:   { color: '#fff', fontSize: 13, fontWeight: '700' },
  body:         { flex: 1, padding: spacing.lg },
  inputRow:     { flexDirection: 'row', gap: 8, marginBottom: spacing.lg },
  input:        { flex: 1, borderWidth: 2, borderColor: colors.border, borderRadius: radius.md, padding: 10, fontSize: 15, color: colors.text, backgroundColor: colors.card },
  addBtn:       { backgroundColor: colors.primary, paddingHorizontal: 16, justifyContent: 'center', borderRadius: radius.md, minWidth: 68, alignItems: 'center' },
  addBtnDisabled:{ opacity: 0.6 },
  addBtnText:   { color: '#fff', fontWeight: '700', fontSize: 14 },
  filters:      { flexDirection: 'row', gap: 6, marginBottom: spacing.md, flexWrap: 'wrap' },
  chip:         { paddingHorizontal: 14, paddingVertical: 5, borderRadius: 20, borderWidth: 2, borderColor: colors.border },
  chipActive:   { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText:     { fontSize: 13, color: colors.muted, fontWeight: '600' },
  chipTextActive:{ color: '#fff' },
  todoItem:     { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, padding: 11, borderRadius: radius.md, borderWidth: 2, borderColor: colors.border, gap: 10 },
  todoItemDone: { opacity: 0.55 },
  checkbox:     { padding: 2 },
  checkBox:     { width: 20, height: 20, borderRadius: 5, borderWidth: 2, borderColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  checkBoxChecked:{ backgroundColor: colors.primary },
  checkMark:    { color: '#fff', fontSize: 13, fontWeight: '800' },
  todoText:     { flex: 1, fontSize: 14, color: colors.text },
  todoTextDone: { textDecorationLine: 'line-through', color: colors.muted },
  delBtn:       { padding: 6 },
  delBtnText:   { color: '#d1d5db', fontSize: 16 },
  empty:        { color: '#d1d5db', textAlign: 'center', fontSize: 14, marginTop: spacing.xxl },
  emptyWrap:    { flex: 1, justifyContent: 'center' },
  footer:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.md, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.border },
  footerCount:  { color: colors.muted, fontSize: 13 },
  footerClear:  { color: colors.muted, fontSize: 13, textDecorationLine: 'underline' },
  alertError:   { backgroundColor: colors.errorBg, padding: 8, borderRadius: radius.sm, marginBottom: spacing.md },
  alertErrorText:{ color: colors.errorText, fontSize: 12 },
});
