'use client';

import type { FC } from 'react';
import { Sun, Trees, Building2, Ban } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { BuildingType } from '@/types';

interface ControlsProps {
  selectedBuilding: BuildingType | null;
  onSelectBuilding: (building: BuildingType | null) => void;
  isGameOver: boolean;
  isLoading: boolean;
}

const buildingTypes: { name: BuildingType; icon: React.ReactNode; description: string }[] = [
  { name: 'solar', icon: <Sun />, description: '+5 Energy. Can reduce Air Quality near housing.' },
  { name: 'park', icon: <Trees />, description: '+1 Air Quality. Boosts happiness of adjacent housing.' },
  { name: 'housing', icon: <Building2 />, description: '+1 Housing. Benefits from adjacent parks.' },
];

const Controls: FC<ControlsProps> = ({ selectedBuilding, onSelectBuilding, isGameOver, isLoading }) => {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Build Your City</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-2">
          {buildingTypes.map((building) => (
            <Button
              key={building.name}
              variant={selectedBuilding === building.name ? 'default' : 'outline'}
              className="h-auto w-full justify-start p-4 text-left"
              onClick={() => onSelectBuilding(building.name)}
              disabled={isGameOver || isLoading}
            >
              <div className="flex items-start gap-4">
                <div className="text-primary">{building.icon}</div>
                <div>
                  <p className="font-semibold capitalize">{building.name.replace('-', ' ')}</p>
                  <p className="text-xs text-muted-foreground">{building.description}</p>
                </div>
              </div>
            </Button>
          ))}
        </div>
        
        {selectedBuilding && (
            <Button
              variant="ghost"
              className="w-full"
              onClick={() => onSelectBuilding(null)}
              disabled={isGameOver || isLoading}
            >
              <Ban className="mr-2 h-4 w-4" />
              Cancel Selection
            </Button>
        )}
      </CardContent>
    </Card>
  );
};

export default Controls;
