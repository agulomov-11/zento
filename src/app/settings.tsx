import { useRouter } from 'expo-router';
import React from 'react';
import MainFrame from '@/components/MainFrame';
import SettingsScreen from '@/screens/SettingsScreen';
import { deleteAccount, remoteAccounts, signOutRemote } from '@/auth';
import { confirm } from '@/confirm';
import { tr } from '@/i18n';
import { forgetDeleted } from '@/sync';
import { useChat, useSettings, useTrips } from '@/store';

export default function SettingsRoute() {
  const router = useRouter();
  const { settings, patch, goToLogin, signOut } = useSettings();
  const { clearChat } = useChat();
  const { clearTrips } = useTrips();
  return (
    <MainFrame>
      <SettingsScreen
        settings={settings}
        onChange={patch}
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/profile'))}
        onLogin={goToLogin}
        onSignOut={async () => {
          // Stack.Protected kirish ekraniga o'zi qaytaradi
          signOut();
          clearChat();
          if (remoteAccounts()) {
            // Sayohatlar hisobda (serverda) qoladi — telefonda boshqa odam ko'rmasin
            clearTrips();
            await forgetDeleted();
            await signOutRemote();
          }
        }}
        onDeleteAccount={async () => {
          if (settings.user && !(await deleteAccount(settings.user.email))) {
            confirm(tr("Hisobni o'chirib bo'lmadi"), tr("Internet aloqasini tekshirib, qayta urinib ko'ring."), () => {}, tr('Yaxshi'));
            return;
          }
          clearTrips();
          clearChat();
          await forgetDeleted();
          signOut();
        }}
      />
    </MainFrame>
  );
}
