/* global jest */
// AsyncStorage'ning rasmiy xotiradagi (in-memory) mock'i — testlar telefon xotirasisiz ishlaydi
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

// Ikonka shriftlari testlarda kerak emas: @expo/vector-icons o'rniga oddiy Text.
// (expo-font testda expo-asset'ni yuklay olmaydi — Metro uni topadi, Jest esa yo'q.)
// Ilova har bir to'plamni alohida yo'ldan import qiladi (butun kutubxona web paketga tushmasin).
jest.mock('@expo/vector-icons/Feather', () => require('./jest.icon-mock'));
jest.mock('@expo/vector-icons/FontAwesome', () => require('./jest.icon-mock'));
jest.mock('@expo/vector-icons/MaterialCommunityIcons', () => require('./jest.icon-mock'));

// Testlar internetga chiqmaydi: kerak bo'lsa test o'z fetch'ini beradi
global.fetch = jest.fn(() => Promise.reject(new Error('offline in tests')));
