'use client';

import { useEffect, useState } from "react";
import styles from '../crud.module.css';
import { Company } from "@/types";
import { parseJsonSafe } from '@/types/parse-json-safe';

export default function CompaniesPage() {
    const [companies, setCompanies] = useState<Company[]>([]);
    const [loading, setLoading] = useState(true);

    //Zustand für das Erstellen (Create)
    const [newName, setNewName] = useState('');
    const [successMessage, setSuccessMessage] = useState(''); //Feedback
    const [errorMessage, setErrorMessage] = useState(''); //Fehler

    //Zustände für das Bearbeiten (Update)
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editingName, setEditingName] = useState('');

    //1. Neuen Eintrag erstellen (CREATE)
    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        console.log("Formular abgeschickt, Name:", newName); // Prüfe F12 Konsole

        if (!newName.trim()) return;

        setSuccessMessage('');
        setErrorMessage('');

        try {
            const res = await fetch('http://localhost:3001/company', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: newName }),
                credentials: 'include',
            });

            console.log("Antwort vom Server Status:", res.status);

            if (res.ok) {
                setNewName('');
                setSuccessMessage('Firma erfolgreich erstellt!');
                fetchCompanies();
            } else {
                const errorData = await res.json().catch(() => ({}));
                setErrorMessage(`Fehler (${res.status}): ${errorData.message || 'unbekannter Fehler'}`);
            }
        } catch (error) {
            console.error('Netzwerkfehler beim Erstellen', error);
            setErrorMessage('Netzwerkfehler: Server nicht erreichbar');
        }

    };


    //2. Daten laden (READ)
    const fetchCompanies = async () => {
        try {
            const res = await fetch('http://localhost:3001/company', {
                credentials: 'include',
            });

            const data = await parseJsonSafe(res);

            if (res.ok) {
                setCompanies(Array.isArray(data) ? data : []);
                setErrorMessage('');
            } else {
                console.error('Fehler beim Laden, Status:', res.status)
            }
        } catch (error) {
            console.error('Fehler beim Laden:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCompanies();
    }, []);

    //3. Eintrag wird aktualisiert (UPDATE)
    const handleUpdate = async (id: number) => {
        if (!editingName.trim()) return;

        try {
            const res = await fetch(`http://localhost:3001/company/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', },
                body: JSON.stringify({ name: editingName }),
                credentials: 'include',
            });

            if (res.ok) {
                setEditingId(null);
                setEditingName('');
                fetchCompanies();
            }
        } catch (error) {
            console.error('Fehler beim Aktualisieren:', error);
        }
    }

    //4. Eintrag wird gelöscht (DELETE)
    const handleDelete = async (id: number) => {
        if (!confirm('Wirklich löschen?')) return;

        try {
            const res = await fetch(`http://localhost:3001/company/${id}`, {
                method: 'DELETE',
                credentials: 'include',
            });

            if (res.ok) {
                fetchCompanies(); //Tabelle wird sofort aktualisiert
            }
        } catch (error) {
            console.error('Fehler beim Löschen:', error);
        }
    };

    if (loading) return <p className={styles.container}>Lade Daten...</p>

    return (
        <div className={styles.container}>
            <h1 className={styles.title}>Firmenverwaltung</h1>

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

            {/* Formular zum Hinzufügen (Create) */}
            <form onSubmit={handleCreate} className={styles.form}>
                <input
                    type="text"
                    placeholder="Neuer Firmenname"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className={styles.input}
                />
                <button type="submit" className={styles.buttonPrimary}>
                    Hinzufügen
                </button>
            </form>

            {/* Tabellenliste (Read, Update, Delete) */}
            <div className={styles.tableContainer}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th className={styles.th}>ID</th>
                            <th className={styles.th}>Name</th>
                            <th className={styles.th}>Erstellt am</th>
                            <th className={styles.th}>Aktionen</th>
                        </tr>
                    </thead>
                    <tbody>
                        {companies.length === 0 ? (
                            <tr>
                                <td colSpan={4} style={{ textAlign: 'center', padding: '16px' }}>
                                    Keine Firmen gefunden.
                                </td>
                            </tr>
                        ) : (
                                companies.map((company) => (
                                    <tr key={company.id}>
                                        <td className={styles.td}>{company.id}</td>

                                        <td className={styles.td}>
                                            {editingId === company.id ? (
                                                <input type="text"
                                                    value={editingName}
                                                    onChange={(e) => setEditingName(e.target.value)}
                                                    className={styles.input} />
                                            ) : (
                                                company.name
                                            )}
                                        </td>

                                        <td className={styles.td}>
                                            {new Date(company.createdAt).toLocaleDateString()}
                                        </td>

                                        <td className={styles.td}>
                                            <div className={styles.actions}>
                                                {editingId === company.id ? (
                                                    <>
                                                        <button
                                                            onClick={() => handleUpdate(company.id)}
                                                            className={styles.buttonSave}
                                                        >
                                                            Speichern
                                                        </button>
                                                        <button
                                                            onClick={() => setEditingId(null)}
                                                            className={styles.buttonCancel}
                                                        >
                                                            Abbrechen
                                                        </button>
                                                    </>
                                                ) : (
                                                    <>
                                                        <button
                                                            onClick={() => {
                                                                setEditingId(company.id);
                                                                setEditingName(company.name);
                                                            }}
                                                            className={styles.buttonEdit}

                                                        >
                                                            Bearbeiten
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(company.id)}
                                                            className={styles.buttonDelete}

                                                        >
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
    );
}