// src/app/dashboard/page.tsx
'use client';

import { useState, useEffect, useCallback } from "react";
import styles from './dashboard.module.css';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

//Interfaces für die Typsicherheit
interface StatsData {
    companies: number;
    users: number;
    products: number;
}

interface InventoryEntry {
    id: number;
    user: string;
    company: string;
    product: string;
    sum: number;
    date: string;
}

//Farbpalette passend zum Dark-Mode
const COLORS = ['#3b82f6', '#10b981', '#f59e0b'];
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

async function parseJsonSafe(res: Response) {
    const text = await res.text();
    if(!text) return null;
    try {
        return JSON.parse(text);
    } catch {
        return { message: text };
    }
}

function formatDate(rawDate?: string): string {
    if(!rawDate) return '-';
    const parsed = new Date(rawDate);
    if(Number.isNaN(parsed.getTime())) return rawDate;
    return parsed.toLocaleDateString('de-DE');
}

export default function DashboardPage() {
    const [stats, setStats] = useState<StatsData>({ companies: 0, users: 0, products: 0 });
    const [entries, setEntries] = useState<InventoryEntry[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>('');


    const fetchDashboardData = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const [prodRes, compRes, userRes] = await Promise.all([
                fetch(`${API_URL}/product`, { credentials: 'include'}),
                fetch(`${API_URL}/company`, { credentials: 'include'}),
                fetch(`${API_URL}/user`, { credentials: 'include'}),
            ]);

            const [prodData, compData, userData] = await Promise.all([
                parseJsonSafe(prodRes),
                parseJsonSafe(compRes),
                parseJsonSafe(userRes),
            ]);

            if(!prodRes.ok) {
                throw new Error(prodData?.message || `Fehler beim Laden der Produkte (${prodRes.status})`);
            }

            if(!compRes.ok) {
                throw new Error(compData?.message || `Fehler beim Laden der Firmen (${compRes.status})`);
            }

            const productsList = Array.isArray(prodData) ? prodData : [];
            const companiesList = Array.isArray(compData) ? compData : [];
            //Falls STAFF keinen Zugriff auf /user hat (403), nicht das ganze Dashboard abbrechen
            const usersList = userRes.ok && Array.isArray(userData) ? userData : [];

            const companyMap = new Map<string | number, string>(
                companiesList.map((c: any) => [c.id, c.name ?? 'Unbekannt'])
            );

            setStats({
                companies: companiesList.length,
                users: usersList.length,
                products: productsList.length,
            });

            const mappedEntries: InventoryEntry[] = productsList.map((item: any, idx: number) => {
                const companyName =
                    item.company?.name ??
                    companyMap.get(item.companyId) ??
                    (typeof item.company === 'string' ? item.company : '-');

                const userName =
                    item.user?.name ??
                    item.user?.email ??
                    item.createdBy?.name ??
                    (typeof item.user === 'string' ? item.user : '-');

                const qauntity = Number(item.sum ?? item.quantity ?? item.stock ?? 0);

                return {
                    id: item.id ?? idx + 1,
                    user: userName,
                    company: companyName,
                    product: item.name ?? item.product ?? item.title ?? 'Unbekannt',
                    sum: Number.isNaN(qauntity) ? 0 : qauntity,
                    date: formatDate(item.date ?? item.updatedAt ?? item.createdAt),
                };
            });

            setEntries(mappedEntries);
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Fehler beim Laden der Dashboard-Daten.';
            setError(message);
            setEntries([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    //Daten für Recharts
    const chartData = [
        { name: 'Companies', value: stats.companies },
        { name: 'Users', value: stats.users },
        { name: 'Products', value: stats.products },
    ];

    return (
        <>
            {/* 1. Entwurf: Sektion für das Kreisdiagramm bzw Statistiken */}
            <section className={styles.chartCard}>
                <h2>Statistische Übersicht</h2>
                <div className={styles.chartWrapper}>
                    {loading ? (
                        <p className={styles.loadingText}>Lade Diagramm-Daten...</p>
                    ) : (
                        <div style={{ width: '100%', height: '280px' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={chartData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={70}
                                        outerRadius={100}
                                        paddingAngle={5}
                                        dataKey="value"
                                        label
                                    >
                                        {chartData.map((_, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: '#131b2e',
                                            borderColor: '#1e293b',
                                            borderRadius: '8px',
                                            color: '#f8fafc'
                                        }}

                                    />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </div>
            </section>

            {/* 2. Entwurf: Sektion für die Tabelle */}
            <section className={styles.tableCard}>
                <h2>Aktuelle Inventar-Einträge</h2>
                <div className={styles.tableContainer}>
                    <table className={styles.dataTable}>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>User</th>
                                <th>Company</th>
                                <th>Product</th>
                                <th>Sum</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={6} style={{ textAlign: 'center', padding: '2rem' }}>
                                        Tabelle wird geladen...
                                    </td>
                                </tr>
                            ) : entries.length === 0 ? (
                                <tr>
                                    <td colSpan={6} style={{ textAlign: 'center', padding: '2rem' }}>
                                        Keine Einträge vorhanden.
                                    </td>
                                </tr>
                            ) : (
                                entries.map((row) => (
                                    <tr key={row.id}>
                                        <td>{row.id}</td>
                                        <td>{row.user}</td>
                                        <td>{row.company}</td>
                                        <td>{row.product}</td>
                                        <td>{row.sum}</td>
                                        <td>{row.date}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>

                </div>

            </section>

        </>
    );
}