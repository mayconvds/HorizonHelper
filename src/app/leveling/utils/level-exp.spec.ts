import { expToNextLevel } from './level-exp';

describe('expToNextLevel', () => {
  it('segue a curva do jogo: 50·N² − 150·N + 200', () => {
    expect(expToNextLevel(1)).toBe(100);
    expect(expToNextLevel(100)).toBe(485_200);
    expect(expToNextLevel(2000)).toBe(199_700_200);
  });
});
