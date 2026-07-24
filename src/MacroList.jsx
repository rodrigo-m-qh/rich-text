import { forwardRef, useEffect, useImperativeHandle, useState } from 'react';

const MacroList = forwardRef(function MacroList({ items, command }, ref) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    setSelectedIndex(0);
  }, [items]);

  const selectItem = (index) => {
    const item = items[index];
    if (item) {
      command(item);
    }
  };

  useImperativeHandle(ref, () => ({
    onKeyDown: ({ event }) => {
      if (event.key === 'ArrowUp') {
        setSelectedIndex((selectedIndex + items.length - 1) % items.length);
        return true;
      }

      if (event.key === 'ArrowDown') {
        setSelectedIndex((selectedIndex + 1) % items.length);
        return true;
      }

      if (event.key === 'Enter') {
        selectItem(selectedIndex);
        return true;
      }

      return false;
    },
  }));

  if (items.length === 0) {
    return <div className="macro-list">No macros found</div>;
  }

  return (
    <div className="macro-list">
      {items.map((item, index) => (
        <button
          type="button"
          key={item.id}
          className={`macro-list__item ${index === selectedIndex ? 'is-selected' : ''}`}
          onClick={() => selectItem(index)}
        >
          <span className="macro-list__label">.{item.id}</span>
          {item.description && (
            <span className="macro-list__description">{item.description}</span>
          )}
        </button>
      ))}
    </div>
  );
});

export default MacroList;
