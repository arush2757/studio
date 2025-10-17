'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { WIN_CONDITIONS } from '@/lib/game-logic';

const HowToPlay = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>How to Play</CardTitle>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="item-1">
            <AccordionTrigger>What is the goal of the game?</AccordionTrigger>
            <AccordionContent>
              The goal is to build a sustainable city within 15 turns. You win by reaching the following scores:
              <ul className="list-disc pl-6 mt-2">
                <li><strong>Energy:</strong> {WIN_CONDITIONS.energy} or more</li>
                <li><strong>Happiness:</strong> {WIN_CONDITIONS.happiness} or more</li>
                <li><strong>Air Quality:</strong> {WIN_CONDITIONS.airQuality} or more</li>
              </ul>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-2">
            <AccordionTrigger>How do I build things?</AccordionTrigger>
            <AccordionContent>
              Select a building from the &quot;Build Your City&quot; panel, then click on any empty square on the grid to place it. Each building placement costs one turn.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-3">
            <AccordionTrigger>What do the buildings do?</AccordionTrigger>
            <AccordionContent>
              Each building has base effects and proximity effects based on what's built next to it.
              <ul className="list-none mt-2 space-y-4">
                <li>
                  <p><strong>Solar Panel:</strong></p>
                  <p className="text-sm text-muted-foreground"><strong>Base:</strong> +5 Energy.</p>
                  <p className="text-sm text-muted-foreground"><strong>Proximity:</strong> Reduces Air Quality by 1 for any adjacent Housing units.</p>
                </li>
                <li>
                  <p><strong>Park:</strong></p>
                  <p className="text-sm text-muted-foreground"><strong>Base:</strong> +1 Air Quality.</p>
                   <p className="text-sm text-muted-foreground"><strong>Proximity:</strong> Increases Happiness by 2 for any adjacent Housing units.</p>
                </li>
                 <li>
                  <p><strong>Housing:</strong></p>
                  <p className="text-sm text-muted-foreground"><strong>Base:</strong> Increases population (but no direct score). Essential for happiness score from parks.</p>
                  <p className="text-sm text-muted-foreground"><strong>Proximity:</strong> Gains +2 Happiness if placed next to a Park, but suffers -1 Air Quality if placed next to a Solar Panel.</p>
                </li>
              </ul>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
};

export default HowToPlay;
