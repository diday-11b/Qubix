import { practiceSettings } from '../shared/practice-settings.js?v=11';
const schema = practiceSettings('potion-lab-alchemy', 'Choose Your Potion', 'words');
schema.defaults.recipe = 'forest';
schema.fields.splice(1, 0, {
  key: 'recipe',
  label: 'Choose a potion recipe',
  type: 'choices',
  options: [
    { value: 'forest', label: 'Forest potion', description: 'Word ingredient and a leaf.' },
    { value: 'starlight', label: 'Starlight potion', description: 'Word ingredient and a star.' },
    { value: 'ocean', label: 'Ocean potion', description: 'Word ingredient and a water drop.' }
  ]
});
export default schema;
