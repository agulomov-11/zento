import { useRouter } from 'expo-router';
import React from 'react';
import { AIAction } from '@/ai';
import { applyPlan } from '@/planner';
import AIScreen from '@/screens/AIScreen';
import { useChat, useSettings, useTrips } from '@/store';
import { useUI } from '@/store/ui';

export default function AIRoute() {
  const router = useRouter();
  const { trips, getTrip, upsertTrip } = useTrips();
  const { settings, spendAI, goToLogin } = useSettings();
  const { messages, setMessages } = useChat();
  const { openTripForm, showTariffs } = useUI();

  /** AI javobidagi tugmalar: do'kon, yangi sayohat yoki rejani qo'shish */
  const runAction = (a: AIAction): boolean => {
    if (a.type === 'openShop') {
      router.navigate('/shop');
      return true;
    }
    if (a.type === 'newTrip') {
      openTripForm({ preset: a.destination });
      return true;
    }
    const trip = getTrip(a.tripId);
    if (!trip) return false;
    upsertTrip(applyPlan(trip, a.date, a.items));
    return true;
  };

  return (
    <AIScreen
      trips={trips}
      settings={settings}
      messages={messages}
      setMessages={setMessages}
      onSpend={spendAI}
      onLimit={() => showTariffs('limit')}
      onAction={runAction}
      locked={!settings.user}
      onLogin={goToLogin}
    />
  );
}
