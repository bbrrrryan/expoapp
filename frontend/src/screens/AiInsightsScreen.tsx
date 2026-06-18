import React, { useState } from 'react';
import { StyleSheet, View, ScrollView, ActivityIndicator, Platform } from 'react-native';
import { Button, Text, Surface } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import api from '../services/api';

export default function AiInsightsScreen() {
  const [aiInsights, setAiInsights] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setAiInsights(null);
    const startTime = Date.now();
    try {
      const response = await api.post('/ai/sales-insights');
      const duration = Date.now() - startTime;
      const minDelay = 2000; // 2 seconds minimum loading time for premium UX
      if (duration < minDelay) {
        await new Promise((resolve) => setTimeout(resolve, minDelay - duration));
      }
      setAiInsights(response.data.insights);
    } catch (err: any) {
      setError('Failed to generate AI insights');
    } finally {
      setLoading(false);
    }
  };

  // Helper to parse plain text/markdown headings into styled UI cards
  const renderFormattedInsights = () => {
    if (!aiInsights) return null;

    const sections = aiInsights.split(/(?=\d\.\s|\n###\s)/);

    return sections.map((section, index) => {
      const trimmed = section.trim();
      if (!trimmed) return null;

      // Extract title and body
      let title = '';
      let body = trimmed;

      const titleMatch = trimmed.match(/^(\d\.\s|###\s|#\s)?([^\n]+)/);
      if (titleMatch) {
        title = titleMatch[2].replace(/\*\*|#/g, '').trim();
        body = trimmed.substring(titleMatch[0].length).trim();
      }

      // Skip empty sections
      if (!title && !body) return null;

      let icon = 'analytics';
      let iconColor = '#a78bfa';
      if (title.toLowerCase().includes('best-selling')) { icon = 'trending-up'; iconColor = '#10b981'; }
      else if (title.toLowerCase().includes('slow-moving')) { icon = 'trending-down'; iconColor = '#f43f5e'; }
      else if (title.toLowerCase().includes('promotion')) { icon = 'gift'; iconColor = '#f59e0b'; }
      else if (title.toLowerCase().includes('peak')) { icon = 'alarm'; iconColor = '#38bdf8'; }
      else if (title.toLowerCase().includes('staffing')) { icon = 'people'; iconColor = '#ec4899'; }

      return (
        <Surface key={index} style={styles.sectionCard} elevation={1}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIconBg, { backgroundColor: iconColor + '15' }]}>
              <Ionicons name={icon as any} size={20} color={iconColor} />
            </View>
            <Text style={styles.sectionTitle}>{title}</Text>
          </View>
          <Text style={styles.sectionBody}>
            {body.replace(/\*/g, '')}
          </Text>
        </Surface>
      );
    });
  };

  return (
    <View style={styles.container}>
      {/* Title Bar */}
      <View style={styles.titleBar}>
        <View style={styles.titleContainer}>
          <View style={styles.iconBg}>
            <Ionicons name="sparkles" size={18} color="#a78bfa" />
          </View>
          <Text style={styles.titleText}>AI Sales Insights</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Intro Banner */}
        <Surface style={styles.introCard} elevation={2}>
          <View style={styles.introHeader}>
            <Text style={styles.introTitle}>Intelligent Performance Analytics</Text>
            <Ionicons name="bulb-outline" size={24} color="#a78bfa" />
          </View>
          <Text style={styles.introDesc}>
            SmartPOS Lite aggregates live database records and queries Google Gemini to extract recommendations, find slow menu items, and optimize staffing schedules.
          </Text>
          <Button
            mode="contained"
            buttonColor="#a78bfa"
            textColor="#0c0f17"
            icon="sparkles"
            onPress={handleGenerate}
            loading={loading}
            disabled={loading}
            style={styles.generateBtn}
            labelStyle={styles.generateLabel}
          >
            {aiInsights ? 'Re-Generate Analysis' : 'Run Sales Audit'}
          </Button>
        </Surface>

        {/* Loading Spinner */}
        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#a78bfa" />
            <Text style={styles.loadingText}>Synthesizing sales metrics and consulting Google Gemini...</Text>
          </View>
        )}

        {/* Error State */}
        {error && !loading && (
          <Surface style={styles.errorCard} elevation={1}>
            <Ionicons name="alert-circle" size={32} color="#f43f5e" />
            <Text style={styles.errorTitle}>Audit Failure</Text>
            <Text style={styles.errorText}>{error}</Text>
          </Surface>
        )}

        {/* Insights Results */}
        {!loading && !error && aiInsights && (
          <View style={styles.resultsContainer}>
            {renderFormattedInsights()}
          </View>
        )}

        {/* Empty State */}
        {!loading && !error && !aiInsights && (
          <View style={styles.emptyState}>
            <Ionicons name="analytics" size={64} color="#232d45" />
            <Text style={styles.emptyTitle}>Insights Not Generated Yet</Text>
            <Text style={styles.emptySubtitle}>Click the button above to run a POS data analysis report.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0c0f17',
  },
  titleBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBg: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#a78bfa15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  titleText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#f8fafc',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  introCard: {
    backgroundColor: '#151c2c',
    borderRadius: 20,
    borderColor: '#232d45',
    borderWidth: 1,
    padding: 24,
    marginBottom: 24,
  },
  introHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  introTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#f8fafc',
  },
  introDesc: {
    fontSize: 13,
    color: '#94a3b8',
    lineHeight: 20,
    marginBottom: 20,
  },
  generateBtn: {
    borderRadius: 12,
    paddingVertical: 4,
  },
  generateLabel: {
    fontWeight: '800',
    fontSize: 14,
  },
  loadingContainer: {
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  loadingText: {
    color: '#a78bfa',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    maxWidth: 260,
    lineHeight: 18,
  },
  errorCard: {
    backgroundColor: '#451a03',
    borderColor: '#78350f',
    borderWidth: 1,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  errorTitle: {
    color: '#fef08a',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 8,
  },
  errorText: {
    color: '#fef08a',
    fontSize: 13,
    marginTop: 4,
    textAlign: 'center',
  },
  resultsContainer: {
    gap: 16,
  },
  sectionCard: {
    backgroundColor: '#151c2c',
    borderRadius: 16,
    borderColor: '#232d45',
    borderWidth: 1,
    padding: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionIconBg: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#f8fafc',
  },
  sectionBody: {
    fontSize: 13,
    color: '#cbd5e1',
    lineHeight: 20,
    fontFamily: Platform.OS === 'ios' ? 'Avenir' : 'System',
  },
  emptyState: {
    paddingVertical: 60,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#475569',
  },
  emptySubtitle: {
    fontSize: 12,
    color: '#334155',
    textAlign: 'center',
  },
});
