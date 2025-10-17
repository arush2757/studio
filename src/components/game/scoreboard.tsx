'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Sun, Heart, Leaf } from 'lucide-react';
import type { Scores } from '@/types';

interface ScoreboardProps {
  scores: Scores;
  turn: number;
}

const Scoreboard = ({ scores, turn }: ScoreboardProps) => {
  const scoreItems = [
    { icon: <Sun className="text-yellow-500" />, label: 'Energy', value: scores.energy },
    { icon: <Heart className="text-red-500" />, label: 'Happiness', value: scores.happiness },
    { icon: <Leaf className="text-green-500" />, label: 'Air Quality', value: scores.airQuality },
  ];

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>City Metrics</CardTitle>
          <p className="text-sm font-semibold text-muted-foreground">Turn: <span className="text-primary font-bold">{turn} / 15</span></p>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-4 text-center">
          {scoreItems.map((item) => (
            <div key={item.label} className="flex flex-col items-center gap-2 p-2 rounded-lg bg-secondary">
              <div className="h-8 w-8">{item.icon}</div>
              <p className="text-sm font-medium text-muted-foreground">{item.label}</p>
              <p className="text-2xl font-bold">{item.value}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default Scoreboard;
