'use client';

import { useEffect, useState } from "react";
import styles from '../crud.module.css';
import { User, Role } from '@/types';
import { parseJsonSafe } from "@/types/parse-json-safe";

export default function UsersPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);

    //Formular-Zustände für Create
    const [newEmail, setNewEmail] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [newName, setNewName] = useState('');
    const [newRole, setNewRole] = useState<Role>('STAFF');

    const [successMessage, setSuccessMessage] = useState(''); //Feedback
    const [errorMessage, setErrorMessage] = useState(''); //Fehler

    //Bearbeitungszustände für Update
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editingName, setEditingName] = useState('');
    const [editingRole, setEditingRole] = useState<Role>('STAFF');

    //Daten laden (READ)
    const fetchUsers = async () => {
        try {
            const res = await fetch('http://localhost:3001/user', {
                credentials: 'include',
            });

            const data = await parseJsonSafe(res);

            if(res.status === 403) {
                setErrorMessage('Sie haben keine administrative Rechte um diese Aktion durchzuführen!');
                setUsers([]);
                return;
            }

            if (!res.ok) {
                setErrorMessage(data?.message || `Fehler beim Laden des Benutzer (Status ${res.status}).`);
                setUsers([]);
                return;
            }

            setUsers(Array.isArray(data) ? data : []);
            setErrorMessage('');
        } catch (error) {
            console.error('Fehler beim Laden der Benutzer:', error);
            const message = 
                error instanceof Error
                    ? error.message
                    : (error as { message?: string})?.message;
            setErrorMessage(message || 'Fehler beim Laden der Benutzer.');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchUsers();
    }, []);

    //Benutzer erstellen (CREATE)
    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newEmail.trim() || !newPassword.trim()) return;

        try {
            const res = await fetch('http://localhost:3001/user', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: newEmail,
                    password: newPassword,
                    name: newName || undefined,
                    role: newRole,
                }),
                credentials: 'include',
            });

            if (res.ok) {
                setNewEmail('');
                setNewPassword('');
                setNewName('');
                setNewRole('STAFF');
                fetchUsers();
            }
        } catch (error) {
            console.error('Fehler beim Erstellen des Benutzers:', error);
        }
    };

    //Benutzer aktualisieren (UPDATE)
    const handleUpdate = async (id: number) => {
        try {
            const res = await fetch(`http://localhost:3001/user/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: editingName || null,
                    role: editingRole,
                }),
                credentials: 'include',
            });

            if (res.ok) {
                setEditingId(null);
                fetchUsers();
            }
        } catch (error) {
            console.error('Fehler beim Aktualisieren des Benutzers:', error);
        }
    };

    //Benutzer löschen (DELETE)
    const handleDelete = async (id: number) => {
        if (!confirm('Benutzer wirklich löschen?')) return;

        try {
            const res = await fetch(`http://localhost:3001/user/${id}`, {
                method: 'DELETE',
                credentials: 'include',
            });

            if (res.ok) {
                fetchUsers();
            }
        } catch (error) {
            console.error('Fehler beim Löschen:', error);
        }
    };

    if (loading) return <p className={styles.container}>Lade Benutzer...</p>;

    return (
        <div className={styles.container}>
            <h1 className={styles.title}>Benutzerverwaltung</h1>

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

            {/* Formular zum Erstellen */}
            <form onSubmit={handleCreate} className={styles.form}>
                <input
                    type="email"
                    placeholder="E-Mail..."
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className={styles.input}
                />
                <input
                    type="text"
                    placeholder="Passwort..."
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className={styles.input}
                />
                <input
                    type="text"
                    placeholder="Name (optional)..."
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className={styles.input}
                />
                <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as Role)}
                    className={styles.input}
                >
                    <option value="STAFF">STAFF</option>
                    <option value="ADMIN">ADMIN</option>
                </select>

                <button type="submit" className={styles.buttonPrimary}>
                    Hinzufügen
                </button>
            </form>

            {/* Tabelle */}
            <div className={styles.tableContainer}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th className={styles.th}>ID</th>
                            <th className={styles.th}>E-Mail</th>
                            <th className={styles.th}>Name</th>
                            <th className={styles.th}>Rolle</th>
                            <th className={styles.th}>Erstellt am</th>
                            <th className={styles.th}>Aktionen</th>
                        </tr>
                    </thead>

                    <tbody>
                        {users.length === 0 ? (
                            <tr>
                                <td colSpan={6} style={{ textAlign: 'center', padding: '16px' }}>
                                    Keine Benutzer gefunden.
                                </td>
                            </tr>
                        ) : (
                            users.map((user) => (
                                <tr key={user.id}>
                                    <td className={styles.td}>{user.id}</td>

                                    {/** E-Mail ist meist fix (oder wird separat geändert), daher hier nur Text */}
                                    <td className={styles.td}>{user.email}</td>

                                    {/** Name (Inline bearbeitbar) */}
                                    <td className={styles.td}>
                                        {editingId === user.id ? (
                                            <input
                                                type="text"
                                                value={editingName}
                                                onChange={(e) => setEditingName(e.target.value)}
                                                className={styles.input}
                                            />
                                        ) : (
                                            user.name || '-'
                                        )}
                                    </td>

                                    {/** Rolle (Entweder Badge oder Select im Bearbeitungsmodus) */}
                                    <td className={styles.id}>
                                        {editingId === user.id ? (
                                            <select
                                                value={editingRole}
                                                onChange={(e) => setEditingRole(e.target.value as Role)}
                                                className={styles.input}
                                            >
                                                <option value="STAFF">STAFF</option>
                                                <option value="ADMIN">ADMIN</option>
                                            </select>
                                        ) : (
                                            <span
                                                style={{
                                                    padding: '2px 8px',
                                                    borderRadius: '4px',
                                                    fontSize: '12px',
                                                    fontWeight: 'bold',
                                                    backgroundColor: user.role === 'ADMIN' ? '#fee2e2' : '#e0e7ff',
                                                    color: user.role === 'ADMIN' ? '#991b1b' : '#3730a3',
                                                }}
                                            >
                                                {user.role}
                                            </span>
                                        )}
                                    </td>

                                    <td className={styles.td}>{new Date(user.createdAt).toLocaleDateString()}</td>

                                    {/** Aktionen (Bearbeiten/Speichern/Abbrechen/Löschen) */}
                                    <td className={styles.td}>
                                        <div className={styles.actions}>
                                            {editingId === user.id ? (
                                                <>
                                                    <button
                                                        onClick={() => handleUpdate(user.id)}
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
                                                            setEditingId(user.id);
                                                            setEditingName(user.name || '');
                                                            setEditingRole(user.role);
                                                        }}
                                                        className={styles.buttonEdit}
                                                    >
                                                        Bearbeiten
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(user.id)}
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