/* global jest */
// AsyncStorage'ning rasmiy xotiradagi (in-memory) mock'i — testlar telefon xotirasisiz ishlaydi
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
