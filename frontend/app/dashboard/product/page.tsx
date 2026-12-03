'use client';

import { useEffect, useState } from 'react';
import styles from '../crud.module.css';
import { Product, Company } from '@/types';
import { parseJsonSafe } from '@/types/parse-json-safe';

export default function productPage() {

    const [products, setProducts] = useState<Product[]>([]);
    const [companies, setCompanies] = useState<Company[]>([]);
    const [loading, setLoading] = useState(true);

    //Formular-Zustände für Create
    const [newSku, setNewSku] = useState('');
    const [newName, setNewName] = useState('');

    const [successMessage, setSuccessMessage] = useState(''); //Feedback
    const [errorMessage, setErrorMessage] = useState(''); //Fehler

    const [newPrice, setNewPrice] = useState('');
    const [newCompanyId, setNewCompanyId] = useState('');

    //Bearbeitungszustände für Update
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editingName, setEditingName] = useState('');
    const [editingPrice, setEditingPrice] = useState<number | string>('');

    //1. Daten laden (Produkte und Firmen für das Dropdown)
    const fetchData = async () => {
        try {
            const [prodRes, compRes] = await Promise.all([
                fetch('http://localhost:3001/product', { credentials: 'include' }),
                fetch('http://localhost:3001/company', { credentials: 'include' }),
            ]);

            const [prodData, compData] = await Promise.all([
                parseJsonSafe(prodRes),
                parseJsonSafe(compRes),
            ]);

            if(prodRes.ok) {
                setProducts(Array.isArray(prodData) ? prodData : []);
            }

            if(compRes.ok) {
                setCompanies(Array.isArray(compData) ? compData : []);
            }

        } catch (error) {
            console.error('Fehler beim Laden der Daten', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    //2. Produkt erstellen (CREATE)
    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newSku.trim() || !newName.trim() || !newPrice || !newCompanyId) return;

        try {
            const res = await fetch('http://localhost:3001/product', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    sku: newSku,
                    name: newName,
                    price: parseFloat(newPrice),
                    companyId: Number(newCompanyId),
                }),
                credentials: 'include',
            });

            if (res.ok) {
                setNewSku('');
                setNewName('');
                setNewPrice('');
                setNewCompanyId('');
                fetchData();
            }
        } catch (error) {
            console.error('Fehler beim Erstellen des Produkts', error);
        }
    };

    //3. Produkt aktualisieren (UPDATE)
    const handleUpdate = async (id: number) => {
        try {
            const res = await fetch(`http://localhost:3001/product/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: editingName,
                    price: parseFloat(String(editingPrice)),
                }),
                credentials: 'include',
            });

            if (res.ok) {
                setEditingId(null);
                fetchData();
            }
        } catch (error) {
            console.error('Fehler beim Aktualisieren der Daten:', error);
        }
    };

    //4. Produkt löschen (DELETE)
    const handleDelete = async (id: number) => {
        if (!confirm('Produkt wirklich löschen?')) return;

        try {
            const res = await fetch(`http://localhost:3001/product/${id}`, {
                method: 'DELETE',
                credentials: 'include',
            });

            if (res.ok) {
                fetchData();
            }
        } catch (error) {
            console.error('Fehler beim Löschen der Daten:', error);
        }
    }

    if (loading) return <p className={styles.container}>Lade Produkte...</p>

    return (
        <div className={styles.container}>
            <h1 className={styles.title}>Produktverwaltung</h1>

            {/** Erfolgs- oder Fehlermeldung anzeigen */}
            {successMessage && (
                <div className={styles.successMsg}>
                    {successMessage}
                </div>
            )}
            {errorMessage && (
                <div className={styles.errorMsg}>
                    {errorMessage}
                </div>
            )}

            {/* Formular zum Erstellen mit Firmen-Auswahl (Foreign Key Dropdown) */}
            <form onSubmit={handleCreate} className={styles.form}>
                <input
                    type="text"
                    placeholder="SKU..."
                    value={newSku}
                    onChange={(e) => setNewSku(e.target.value)}
                    className={styles.input}
                />
                <input
                    type="text"
                    placeholder="Produktname..."
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className={styles.input}
                />
                <input
                    type="number"
                    step={0.01}
                    placeholder='Preis...'
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className={styles.input}
                />
                <select
                    value={newCompanyId}
                    onChange={(e) => setNewCompanyId(e.target.value)}
                    className={styles.input}
                >
                    <option value="">Firma auswählen...</option>
                    {companies.map((comp) => (
                        <option key={comp.id} value={comp.id}>
                            {comp.name}
                        </option>
                    ))}
                </select>
                <button type='submit' className={styles.buttonPrimary}>
                    Hinzufügen
                </button>
            </form>

            {/* Tabelle */}
            <div className={styles.tableContainer}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th className={styles.th}>ID</th>
                            <th className={styles.th}>SKU</th>
                            <th className={styles.th}>Name</th>
                            <th className={styles.th}>Preis</th>
                            <th className={styles.th}>Firma</th>
                            <th className={styles.th}>Aktionen</th>
                        </tr>
                    </thead>

                    <tbody>
                        {products.length === 0 ? (
                            <tr>
                                <td colSpan={6} style={{ textAlign: 'center', padding: '16px' }}>
                                    Keine Produkte gefunden.
                                </td>
                            </tr>
                        ) : (
                            products.map((prod) => (
                                <tr key={prod.id}>
                                    <td className={styles.td}>{prod.id}</td>
                                    <td className={styles.td}>{prod.sku}</td>
                                    <td className={styles.td}>
                                        {editingId === prod.id ? (
                                            <input
                                                type="text"
                                                value={editingName}
                                                onChange={(e) => setEditingName(e.target.value)}
                                                className={styles.input}
                                            />
                                        ) : (
                                            prod.name
                                        )}
                                    </td>
                                    <td className={styles.td}>
                                        {editingId === prod.id ? (
                                            <input
                                                type="number"
                                                step={0.01}
                                                value={editingPrice}
                                                onChange={(e) => setEditingPrice(e.target.value)}
                                                className={styles.input}
                                            />
                                        ) : (
                                            `€ ${prod.price}`
                                        )}
                                    </td>
                                    <td className={styles.td}>
                                        {prod.company?.name || `Firma-ID: ${prod.companyId}`}
                                    </td>
                                    <td className={styles.td}>
                                        <div className={styles.actions}>
                                            {editingId === prod.id ? (
                                                <>
                                                    <button onClick={() => handleUpdate(prod.id)} className={styles.buttonSave}>
                                                        Speichern
                                                    </button>
                                                    <button onClick={() => setEditingId(null)} className={styles.buttonCancel}>
                                                        Abbrechen
                                                    </button>
                                                </>
                                            ) : (
                                                <>
                                                    <button
                                                        onClick={() => {
                                                            setEditingId(prod.id);
                                                            setEditingName(prod.name);
                                                            setEditingPrice(prod.price)
                                                        }}
                                                        className={styles.buttonEdit}
                                                    >
                                                        Bearbeiten
                                                    </button>
                                                    <button onClick={() => handleDelete(prod.id)} className={styles.buttonDelete}>
                                                        Löschen
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )

}