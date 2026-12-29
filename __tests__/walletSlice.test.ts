import walletReducer, {
  INITIAL_WALLET_STATE,
  adjustCardMonthlyLimit,
  executeTransfer,
  toggleCardChannel,
  toggleCardFreeze,
} from '../src/Redux/Slices/walletSlice';
import { calculateTransferFee } from '../src/Helpers/formatters';

describe('walletSlice', () => {
  it('executes a valid transfer, deducts amount + network fee, and prepends ledger entry', () => {
    const amount = 400;
    const expectedFee = calculateTransferFee(amount);

    const nextState = walletReducer(
      INITIAL_WALLET_STATE,
      executeTransfer({
        recipientName: 'Nadia Hassan',
        recipientHandle: '@nadia.ops',
        amount,
        currency: 'USD',
        note: 'Vendor settlement',
        reference: 'VG-2026-TEST1',
        createdAt: '2026-12-29T12:00:00.000Z',
      }),
    );

    expect(nextState.lastError).toBeNull();
    expect(nextState.balance).toBe(
      Math.round((INITIAL_WALLET_STATE.balance - amount - expectedFee) * 100) / 100,
    );
    expect(nextState.lastTransferReference).toBe('VG-2026-TEST1');
    expect(nextState.transactions[0].reference).toBe('VG-2026-TEST1');
    expect(nextState.transactions[0].fee).toBe(expectedFee);
  });

  it('rejects overdraft transfers without mutating balance', () => {
    const nextState = walletReducer(
      INITIAL_WALLET_STATE,
      executeTransfer({
        recipientName: 'Large Wire',
        recipientHandle: '@wire.dest',
        amount: 999_999,
        currency: 'USD',
      }),
    );

    expect(nextState.lastError).toBe('INSUFFICIENT_FUNDS');
    expect(nextState.balance).toBe(INITIAL_WALLET_STATE.balance);
    expect(nextState.transactions).toHaveLength(INITIAL_WALLET_STATE.transactions.length);
  });

  it('freezes/unfreezes virtual cards, clamps spending limits, and toggles channels', () => {
    let state = walletReducer(INITIAL_WALLET_STATE, toggleCardFreeze('card-vg-01'));
    expect(state.cards[0].status).toBe('frozen');

    state = walletReducer(state, toggleCardFreeze('card-vg-01'));
    expect(state.cards[0].status).toBe('active');

    state = walletReducer(
      state,
      adjustCardMonthlyLimit({ cardId: 'card-vg-01', delta: 500 }),
    );
    expect(state.cards[0].monthlyLimit).toBe(10500);

    state = walletReducer(
      state,
      toggleCardChannel({ cardId: 'card-vg-01', channel: 'contactless' }),
    );
    expect(state.cards[0].contactlessEnabled).toBe(false);
  });
});
