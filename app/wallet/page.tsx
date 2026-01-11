'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts'
import { toast } from 'react-toastify'

interface WalletData {
    totalSales: number
    grossEarnings: number
    netEarnings: number
    withdrawnAmount: number
    availableBalance: number
    transactions: Array<{
        id: string
        date: string
        amount: number
        netAmount: number
        buyer: string
        recommendation: string
    }>
    chartData: Array<{
        name: string
        value: number
    }>
}

export default function WalletPage() {
    const { data: session, status } = useSession()
    const router = useRouter()
    const [data, setData] = useState<WalletData | null>(null)
    const [loading, setLoading] = useState(true)
    const [isWithdrawing, setIsWithdrawing] = useState(false)

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login')
            return
        }
        if (status === 'authenticated') {
            fetchWalletData()
        }
    }, [status, router])

    const fetchWalletData = async () => {
        try {
            const res = await fetch('/api/wallet')
            if (!res.ok) throw new Error('Veriler yüklenemedi')
            const walletData = await res.json()
            setData(walletData)
        } catch (error) {
            console.error(error)
            toast.error('Cüzdan bilgileri yüklenirken bir hata oluştu')
        } finally {
            setLoading(false)
        }
    }

    const handleWithdraw = async () => {
        if (!data || data.availableBalance <= 0) return

        setIsWithdrawing(true)
        // Mock API call delay
        await new Promise(resolve => setTimeout(resolve, 1500))

        toast.success('Para çekme talebiniz alındı. İncelendikten sonra hesabınıza yatırılacaktır.')
        setIsWithdrawing(false)
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-secondary flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand"></div>
            </div>
        )
    }

    if (!data) return null

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="container mx-auto px-4 max-w-5xl">
                {/* Breadcrumb */}
                <nav className="mb-6">
                    <ol className="flex items-center space-x-2 text-sm text-gray-500">
                        <li><Link href="/" className="hover:text-text">Ana Sayfa</Link></li>
                        <li>/</li>
                        <li className="text-text font-medium">Cüzdanım</li>
                    </ol>
                </nav>

                <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Cüzdan ve Kazançlar</h1>
                        <p className="text-gray-500">Önerilerinizden elde ettiğiniz gelirleri takip edin</p>
                    </div>
                    <button
                        onClick={handleWithdraw}
                        disabled={isWithdrawing || data.availableBalance <= 0}
                        className="px-6 py-3 bg-green-600 text-white rounded-lg font-semibold shadow-sm hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-2"
                    >
                        {isWithdrawing ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                İşleniyor...
                            </>
                        ) : (
                            <>
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                                Para Çek ({data.availableBalance.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺)
                            </>
                        )}
                    </button>
                </header>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    {/* Total Sales */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-gray-500 text-sm font-medium">Toplam Satış</h3>
                            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                </svg>
                            </div>
                        </div>
                        <p className="text-3xl font-bold text-gray-900">{data.totalSales}</p>
                        <p className="text-sm text-gray-500 mt-1">Adet öneri satıldı</p>
                    </div>

                    {/* Net Earnings */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-gray-500 text-sm font-medium">Net Kazanç</h3>
                            <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                        </div>
                        <p className="text-3xl font-bold text-gray-900">₺{data.netEarnings.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</p>
                        <p className="text-sm text-gray-500 mt-1">Platform kesintisi sonrası</p>
                    </div>

                    {/* Available Balance */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-gray-500 text-sm font-medium">Çekilebilir Bakiye</h3>
                            <div className="p-2 bg-green-50 text-green-600 rounded-lg">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                                </svg>
                            </div>
                        </div>
                        <p className="text-3xl font-bold text-gray-900">₺{data.availableBalance.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</p>
                        <p className="text-sm text-gray-500 mt-1">Hemen çekebileceğiniz tutar</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Chart Section */}
                    <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <h3 className="text-lg font-bold text-gray-900 mb-6">Gelir Grafiği (Son 6 Ay)</h3>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={data.chartData}>
                                    <defs>
                                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#0D9488" stopOpacity={0.1} />
                                            <stop offset="95%" stopColor="#0D9488" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                    <XAxis
                                        dataKey="name"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#6B7280', fontSize: 12 }}
                                        dy={10}
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#6B7280', fontSize: 12 }}
                                        tickFormatter={(value) => `₺${value}`}
                                    />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                        formatter={(value: number) => [`₺${value.toLocaleString()}`, 'Kazanç']}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="value"
                                        stroke="#0D9488"
                                        strokeWidth={3}
                                        fillOpacity={1}
                                        fill="url(#colorValue)"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Recent Transactions */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-fit">
                        <h3 className="text-lg font-bold text-gray-900 mb-6">Son İşlemler</h3>
                        <div className="space-y-4">
                            {data.transactions.length === 0 ? (
                                <p className="text-gray-500 text-center py-4">Henüz işlem yok</p>
                            ) : (
                                data.transactions.slice(0, 5).map((tx) => (
                                    <div key={tx.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition">
                                        <div>
                                            <p className="text-sm font-medium text-gray-900 truncate max-w-[150px]">{tx.recommendation}</p>
                                            <p className="text-xs text-gray-500">{new Date(tx.date).toLocaleDateString('tr-TR')}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-bold text-green-600">+₺{tx.netAmount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</p>
                                            <p className="text-xs text-gray-400">Komisyon: %20</p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                        {data.transactions.length > 5 && (
                            <button className="w-full mt-4 text-center text-sm text-brand font-medium hover:text-brand-dark">
                                Tümünü Gör
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
