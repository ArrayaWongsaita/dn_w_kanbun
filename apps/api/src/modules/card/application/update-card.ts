import { Injectable } from '@nestjs/common';
import type { Card } from '../domain/card.js';
import { CardRepository } from '../domain/card.repository.js';
import { ColumnCardsLoader } from './column-cards-loader.js';

type UpdateCardInput = { cardId: string; title?: string; description?: string };

@Injectable()
export class UpdateCard {
  constructor(
    private readonly columns: ColumnCardsLoader,
    private readonly cards: CardRepository,
  ) {}

  async execute({ cardId, title, description }: UpdateCardInput): Promise<Card> {
    const column = await this.columns.loadHolding(cardId);
    const card = column.getCard(cardId);

    card.edit({ title, description });

    await this.cards.save(column);
    return card;
  }
}
