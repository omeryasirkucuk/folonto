import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/authOptions'

export async function GET(request: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
        return NextResponse.json({ error: 'Giriş yapmalısınız' }, { status: 401 })
    }

    try {
        const userId = session.user.id

        // Fetch all sales (purchases of my recommendations)
        const sales = await prisma.purchase.findMany({
            where: {
                recommendation: {
                    userId: userId,
                },
                status: 'completed', // Only count completed sales
            },
            include: {
                recommendation: {
                    select: {
                        title: true,
                    },
                },
                user: {
                    select: {
                        name: true,
                        email: true, // Maybe hide email for privacy? Keeping it for now.
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        })

        // Calculate totals
        const totalEarnings = sales.reduce((sum, sale) => sum + sale.amount, 0)

        // Mock platform fee (e.g., 20%)
        const platformFeeRate = 0.20
        const netEarnings = totalEarnings * (1 - platformFeeRate)

        // For now, assume no withdrawals have been made
        const withdrawnAmount = 0
        const availableBalance = netEarnings - withdrawnAmount

        // Group by month for chart (last 6 months)
        const monthlyStats: Record<string, number> = {}
        const now = new Date()
        for (let i = 5; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
            const key = d.toLocaleString('tr-TR', { month: 'short' })
            monthlyStats[key] = 0
        }

        sales.forEach(sale => {
            const d = new Date(sale.createdAt)
            // Only if within last 6 months approximately
            const monthDiff = (now.getFullYear() - d.getFullYear()) * 12 + (now.getMonth() - d.getMonth())
            if (monthDiff >= 0 && monthDiff < 6) {
                const key = d.toLocaleString('tr-TR', { month: 'short' })
                if (monthlyStats[key] !== undefined) {
                    monthlyStats[key] += sale.amount * (1 - platformFeeRate)
                }
            }
        })

        return NextResponse.json({
            totalSales: sales.length,
            grossEarnings: totalEarnings,
            netEarnings,
            withdrawnAmount,
            availableBalance,
            transactions: sales.map(s => ({
                id: s.id,
                date: s.createdAt,
                amount: s.amount,
                netAmount: s.amount * (1 - platformFeeRate),
                buyer: s.user.name,
                recommendation: s.recommendation.title,
            })),
            chartData: Object.entries(monthlyStats).map(([name, value]) => ({ name, value })),
        })

    } catch (error) {
        console.error('Wallet error:', error)
        return NextResponse.json({ error: 'Cüzdan bilgileri alınamadı' }, { status: 500 })
    }
}
