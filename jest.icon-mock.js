// Ikonka o'rniga oddiy Text (ikonka nomi bilan) — jest.setup.js'dagi mock'lar uchun
const React = require('react');
const { Text } = require('react-native');

const Icon = ({ name }) => React.createElement(Text, null, name);
module.exports = { __esModule: true, default: Icon };
