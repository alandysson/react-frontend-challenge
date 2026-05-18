import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MovieSearch } from './MovieSearch';

function Wrapper({ onValueChange }: { onValueChange?: (v: string) => void }) {
  const [value, setValue] = useState('');
  return (
    <MovieSearch
      value={value}
      onChange={(v) => {
        setValue(v);
        onValueChange?.(v);
      }}
    />
  );
}

describe('MovieSearch', () => {
  it('dispara onChange acompanhando o valor digitado', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Wrapper onValueChange={onValueChange} />);

    await user.type(screen.getByPlaceholderText(/buscar/i), 'matrix');
    expect(onValueChange).toHaveBeenLastCalledWith('matrix');
  });

  it('exibe botão de limpar quando há valor', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<MovieSearch value="batman" onChange={onChange} />);

    const clearButton = screen.getByRole('button', { name: /limpar/i });
    await user.click(clearButton);
    expect(onChange).toHaveBeenCalledWith('');
  });

  it('não mostra botão de limpar quando vazio', () => {
    render(<MovieSearch value="" onChange={vi.fn()} />);
    expect(screen.queryByRole('button', { name: /limpar/i })).not.toBeInTheDocument();
  });
});
