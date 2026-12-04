import { useSaved } from '../context/SavedContext';
import './SaveButton.css';

export const SaveButton = ({ item }) => {
  const { isSaved, toggleSave } = useSaved();
  const saved = isSaved(item.type, item.slug);

  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleSave(item);
  };

  return (
    <button
      type="button"
      className={`save-btn ${saved ? 'save-btn--active' : ''}`}
      onClick={handleClick}
      aria-pressed={saved}
    >
      {saved ? 'Saved to Trip' : '+ Save to Trip'}
    </button>
  );
};