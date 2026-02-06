'use client'

import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { Area, AreaChart, Bar, BarChart, XAxis, YAxis, CartesianGrid, Line, LineChart } from 'recharts'
import type { RoundData } from '@/lib/match-types'

interface LiveChartsProps {
  roundHistory: RoundData[]
}

const chartConfig = {
  red: {
    label: 'SENTINELS',
    color: 'oklch(0.55 0.25 25)',
  },
  blue: {
    label: 'FNATIC',
    color: 'oklch(0.55 0.2 250)',
  },
}

export function LiveCharts({ roundHistory }: LiveChartsProps) {
  // Calculate cumulative scores for momentum chart
  const momentumData = roundHistory.reduce((acc, round, index) => {
    const prevRed = index > 0 ? acc[index - 1].redScore : 0
    const prevBlue = index > 0 ? acc[index - 1].blueScore : 0
    
    return [...acc, {
      round: `R${round.round}`,
      redScore: prevRed + (round.winner === 'red' ? 1 : 0),
      blueScore: prevBlue + (round.winner === 'blue' ? 1 : 0),
      advantage: (prevRed + (round.winner === 'red' ? 1 : 0)) - (prevBlue + (round.winner === 'blue' ? 1 : 0)),
    }]
  }, [] as { round: string; redScore: number; blueScore: number; advantage: number }[])

  // K/D data per round
  const kdData = roundHistory.map(round => ({
    round: `R${round.round}`,
    redKills: round.redKills,
    blueKills: round.blueKills,
  }))

  // Damage data per round
  const damageData = roundHistory.map(round => ({
    round: `R${round.round}`,
    redDamage: round.redDamage,
    blueDamage: round.blueDamage,
  }))

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* Momentum Chart */}
      <div className="rounded-lg border border-border bg-card p-4">
        <h3 className="mb-4 text-sm font-semibold text-foreground">Score Momentum</h3>
        <ChartContainer config={chartConfig} className="h-[200px] w-full">
          <AreaChart data={momentumData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="redGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="oklch(0.55 0.25 25)" stopOpacity={0.4} />
                <stop offset="95%" stopColor="oklch(0.55 0.25 25)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="blueGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="oklch(0.55 0.2 250)" stopOpacity={0.4} />
                <stop offset="95%" stopColor="oklch(0.55 0.2 250)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.25 0.02 260)" />
            <XAxis 
              dataKey="round" 
              stroke="oklch(0.6 0 0)" 
              fontSize={10} 
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              stroke="oklch(0.6 0 0)" 
              fontSize={10} 
              tickLine={false}
              axisLine={false}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Area
              type="monotone"
              dataKey="redScore"
              stroke="oklch(0.55 0.25 25)"
              strokeWidth={2}
              fill="url(#redGradient)"
              name="red"
            />
            <Area
              type="monotone"
              dataKey="blueScore"
              stroke="oklch(0.55 0.2 250)"
              strokeWidth={2}
              fill="url(#blueGradient)"
              name="blue"
            />
          </AreaChart>
        </ChartContainer>
      </div>

      {/* K/D Chart */}
      <div className="rounded-lg border border-border bg-card p-4">
        <h3 className="mb-4 text-sm font-semibold text-foreground">Kills Per Round</h3>
        <ChartContainer config={chartConfig} className="h-[200px] w-full">
          <BarChart data={kdData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.25 0.02 260)" />
            <XAxis 
              dataKey="round" 
              stroke="oklch(0.6 0 0)" 
              fontSize={10}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              stroke="oklch(0.6 0 0)" 
              fontSize={10}
              tickLine={false}
              axisLine={false}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="redKills" fill="oklch(0.55 0.25 25)" radius={[2, 2, 0, 0]} name="red" />
            <Bar dataKey="blueKills" fill="oklch(0.55 0.2 250)" radius={[2, 2, 0, 0]} name="blue" />
          </BarChart>
        </ChartContainer>
      </div>

      {/* Damage Chart */}
      <div className="rounded-lg border border-border bg-card p-4 lg:col-span-2">
        <h3 className="mb-4 text-sm font-semibold text-foreground">Damage Per Round</h3>
        <ChartContainer config={chartConfig} className="h-[200px] w-full">
          <LineChart data={damageData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.25 0.02 260)" />
            <XAxis 
              dataKey="round" 
              stroke="oklch(0.6 0 0)" 
              fontSize={10}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              stroke="oklch(0.6 0 0)" 
              fontSize={10}
              tickLine={false}
              axisLine={false}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Line
              type="monotone"
              dataKey="redDamage"
              stroke="oklch(0.55 0.25 25)"
              strokeWidth={2}
              dot={{ fill: 'oklch(0.55 0.25 25)', strokeWidth: 0, r: 3 }}
              activeDot={{ r: 5, fill: 'oklch(0.65 0.25 25)' }}
              name="red"
            />
            <Line
              type="monotone"
              dataKey="blueDamage"
              stroke="oklch(0.55 0.2 250)"
              strokeWidth={2}
              dot={{ fill: 'oklch(0.55 0.2 250)', strokeWidth: 0, r: 3 }}
              activeDot={{ r: 5, fill: 'oklch(0.65 0.2 250)' }}
              name="blue"
            />
          </LineChart>
        </ChartContainer>
      </div>
    </div>
  )
}
