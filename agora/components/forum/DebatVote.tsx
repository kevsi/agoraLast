'use client';
import React, { useState } from 'react';
import { Button } from '../ui/Button';

export const DebatVote: React.FC = () => {
  const [pour, setPour] = useState(0);
  const [contre, setContre] = useState(0);

  return (
    <div className="flex space-x-4 mt-4">
      <Button onClick={() => setPour(pour + 1)} variant="primary">
        Pour ({pour})
      </Button>
      <Button onClick={() => setContre(contre + 1)} variant="danger">
        Contre ({contre})
      </Button>
    </div>
  );
};

export default DebatVote;
