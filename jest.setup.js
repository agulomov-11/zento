/* global jest */
// AsyncStorage'ning rasmiy xotiradagi (in-memory) mock'i — testlar telefon xotirasisiz ishlaydi
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

// Ikonka shriftlari testlarda kerak emas: @expo/vector-icons o'rniga oddiy Text.
// (expo-font testda expo-asset'ni yuklay olmaydi — Metro uni topadi, Jest esa yo'q.)
jest.mock('@expo/vector-icons', () => {
  const { Text } = require('react-native');
  const Icon = ({ name }) => require('react').createElement(Text, null, name);
  return { Feather: Icon, FontAwesome: Icon };
});
