import { useEffect, useState } from 'react';

const apiUrl = new URL('/api/items', window.location.origin).href;

function ItemList({ items, onSelect }) {
  if (items.length === 0) return <p>No items yet.</p>;

  return (
    <ul>
      {items.map(item => (
        <li key={item.id}>
          <button onClick={() => onSelect(item)}>{item.name}</button>
        </li>
      ))}
    </ul>
  );
}

function ItemDetail({ item, onBack }) {
  return (
    <section>
      <h2>{item.name}</h2>
      <p>Price: {item.price ?? 'Not provided'}</p>
      <button onClick={onBack}>Back to items</button>
    </section>
  );
}

function AddItemForm({ onAdd }) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    const cleanName = name.trim();
    if (!cleanName) {
      setError('Please enter an item name.');
      return;
    }

    setError('');
    setSaving(true);

    try {
      await onAdd(cleanName);
      setName('');
    } catch {
      setError('Failed to add item. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Add an item</h2>
      <label htmlFor="item-name">Name</label>
      <input
        id="item-name"
        value={name}
        disabled={saving}
        onChange={event => {
          setName(event.target.value);
          setError('');
        }}
      />
      <button type="submit" disabled={saving}>
        {saving ? 'Saving…' : 'Add item'}
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}

export default function App() {
  const [items, setItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadItems() {
      try {
        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error();

        const data = await response.json();
        if (active) setItems(data);
      } catch {
        if (active) setError('Failed to load items.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadItems();
    return () => {
      active = false;
    };
  }, []);

  async function addItem(name) {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });

    if (!response.ok) throw new Error();

    const newItem = await response.json();
    setItems(currentItems => [...currentItems, newItem]);
  }

  if (loading) return <p role="status">Loading items…</p>;
  if (error) return <p role="alert">{error}</p>;
///
  return (
    <main>
      <h1>Items</h1>
      {selectedItem ? (
        <ItemDetail
          item={selectedItem}
          onBack={() => setSelectedItem(null)}
        />
      ) : (
        <>
          <ItemList items={items} onSelect={setSelectedItem} />
          <AddItemForm onAdd={addItem} />
        </>
      )}
    </main>
  );
}