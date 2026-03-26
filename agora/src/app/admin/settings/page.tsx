'use client';

import { useState } from 'react';
import AdminModal from '@/src/components/admin/AdminModal';

interface SettingRowProps {
  label: string;
  description: string;
  enabled: boolean;
  onChange: (val: boolean) => void;
}

// SettingRow must be declared outside the component to avoid re-creation on each render
function SettingRow({ label, description, enabled, onChange }: SettingRowProps) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '16px 0',
        borderBottom: '1px solid #f0f0f5',
      }}
    >
      <div>
        <p style={{ fontSize: '13px', fontWeight: 600, color: '#1a1a2e', margin: '0 0 4px' }}>
          {label}
        </p>
        <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0 }}>
          {description}
        </p>
      </div>
      <button
        onClick={() => onChange(!enabled)}
        style={{
          width: '44px',
          height: '24px',
          borderRadius: '12px',
          border: 'none',
          background: enabled ? '#6366f1' : '#f0f0f5',
          cursor: 'pointer',
          position: 'relative',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            position: 'absolute',
            width: '20px',
            height: '20px',
            borderRadius: '50%',
            background: 'white',
            top: '2px',
            left: enabled ? '22px' : '2px',
            transition: 'left 200ms ease',
          }}
        />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [twoFactorAuth, setTwoFactorAuth] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: 800, color: '#1a1a2e', margin: '0 0 4px' }}>
          Paramètres
        </h1>
        <p style={{ fontSize: '13px', color: '#9ca3af', margin: 0 }}>
          Configurez la plateforme AGORA et les options système
        </p>
      </div>

      {/* System Settings */}
      <div
        style={{
          background: 'white',
          border: '1px solid #f0f0f5',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '24px',
          boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
        }}
      >
        <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#1a1a2e', margin: '0 0 16px' }}>
          Paramètres système
        </h3>
        <SettingRow
          label="Mode maintenance"
          description="La plateforme ne sera accessible que par les administrateurs"
          enabled={maintenanceMode}
          onChange={setMaintenanceMode}
        />
        <SettingRow
          label="Notifications par email"
          description="Recevoir les alertes de modération par email"
          enabled={emailNotifications}
          onChange={setEmailNotifications}
        />
        <SettingRow
          label="Authentification à deux facteurs"
          description="Activer 2FA pour les comptes administrateur"
          enabled={twoFactorAuth}
          onChange={setTwoFactorAuth}
        />
      </div>

      {/* Moderation Settings */}
      <div
        style={{
          background: 'white',
          border: '1px solid #f0f0f5',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '24px',
          boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
        }}
      >
        <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#1a1a2e', margin: '0 0 16px' }}>
          Paramètres de modération
        </h3>

        <div style={{ marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid #f0f0f5' }}>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#1a1a2e', marginBottom: '6px' }}>
            Nombre minimal de signalements avant action automatique
          </label>
          <input
            type="number"
            defaultValue="5"
            min="1"
            max="50"
            style={{
              width: '100%',
              maxWidth: '120px',
              padding: '10px 12px',
              border: '1px solid #f0f0f5',
              borderRadius: '10px',
              fontSize: '13px',
              background: '#f8f8fc',
              color: '#1a1a2e',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div style={{ marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid #f0f0f5' }}>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#1a1a2e', marginBottom: '6px' }}>
            Durée d'un ban temporaire (en jours)
          </label>
          <input
            type="number"
            defaultValue="7"
            min="1"
            max="365"
            style={{
              width: '100%',
              maxWidth: '120px',
              padding: '10px 12px',
              border: '1px solid #f0f0f5',
              borderRadius: '10px',
              fontSize: '13px',
              background: '#f8f8fc',
              color: '#1a1a2e',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#1a1a2e', marginBottom: '6px' }}>
            Mots-clés filtrés automatiquement
          </label>
          <textarea
            defaultValue="spam&#10;abuse&#10;hate"
            rows={3}
            style={{
              width: '100%',
              padding: '10px 12px',
              border: '1px solid #f0f0f5',
              borderRadius: '10px',
              fontSize: '13px',
              background: '#f8f8fc',
              color: '#1a1a2e',
              boxSizing: 'border-box',
              fontFamily: 'inherit',
              resize: 'none',
            }}
          />
          <p style={{ fontSize: '11px', color: '#9ca3af', margin: '4px 0 0' }}>
            Un mot-clé par ligne
          </p>
        </div>
      </div>

      {/* Content Settings */}
      <div
        style={{
          background: 'white',
          border: '1px solid #f0f0f5',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '24px',
          boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
        }}
      >
        <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#1a1a2e', margin: '0 0 16px' }}>
          Paramètres du contenu
        </h3>

        <div style={{ marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid #f0f0f5' }}>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#1a1a2e', marginBottom: '6px' }}>
            Longueur maximale d'un article (caractères)
          </label>
          <input
            type="number"
            defaultValue="5000"
            min="100"
            max="50000"
            step="100"
            style={{
              width: '100%',
              maxWidth: '120px',
              padding: '10px 12px',
              border: '1px solid #f0f0f5',
              borderRadius: '10px',
              fontSize: '13px',
              background: '#f8f8fc',
              color: '#1a1a2e',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#1a1a2e', marginBottom: '6px' }}>
            Taille maximale d'image (MB)
          </label>
          <input
            type="number"
            defaultValue="10"
            min="1"
            max="100"
            style={{
              width: '100%',
              maxWidth: '120px',
              padding: '10px 12px',
              border: '1px solid #f0f0f5',
              borderRadius: '10px',
              fontSize: '13px',
              background: '#f8f8fc',
              color: '#1a1a2e',
              boxSizing: 'border-box',
            }}
          />
        </div>
      </div>

      {/* Danger Zone */}
      <div
        style={{
          background: '#fef2f2',
          border: '1px solid #fecaca',
          borderRadius: '16px',
          padding: '24px',
          boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
        }}
      >
        <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#ef4444', margin: '0 0 16px' }}>
          ⚠️ Zone dangereuse
        </h3>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '12px',
          }}
        >
          <div>
            <p style={{ fontSize: '12px', color: '#ef4444', fontWeight: 600, margin: '0 0 8px' }}>
              Réinitialiser les statistiques
            </p>
            <p style={{ fontSize: '11px', color: '#b91c1c', margin: '0 0 12px' }}>
              Cette action réinitialisera tous les compteurs de la plateforme
            </p>
            <button
              onClick={() => setResetModalOpen(true)}
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '10px',
                border: '1px solid #ef4444',
                background: 'transparent',
                color: '#ef4444',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Réinitialiser
            </button>
          </div>

          <div>
            <p style={{ fontSize: '12px', color: '#ef4444', fontWeight: 600, margin: '0 0 8px' }}>
              Supprimer toutes les données
            </p>
            <p style={{ fontSize: '11px', color: '#b91c1c', margin: '0 0 12px' }}>
              Cette action ne peut pas être annulée et supprimera TOUT
            </p>
            <button
              onClick={() => setDeleteModalOpen(true)}
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '10px',
                border: 'none',
                background: '#ef4444',
                color: 'white',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Supprimer tout
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <AdminModal
        isOpen={resetModalOpen}
        title="Réinitialiser les statistiques"
        onClose={() => setResetModalOpen(false)}
        onConfirm={() => setResetModalOpen(false)}
        confirmText="Réinitialiser"
        isDanger
      >
        <p style={{ fontSize: '13px', color: '#6b7280', margin: '0 0 8px' }}>
          êtes-vous certain ? Cette action réinitialisera :
        </p>
        <ul style={{ fontSize: '12px', color: '#6b7280', margin: '0', paddingLeft: '20px' }}>
          <li>Les compteurs de votes</li>
          <li>Les statistiques d'articles</li>
          <li>Les classements</li>
          <li>Les données d'engagement</li>
        </ul>
      </AdminModal>

      <AdminModal
        isOpen={deleteModalOpen}
        title="Supprimer TOUTES les données"
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={() => setDeleteModalOpen(false)}
        confirmText="Supprimer tout"
        isDanger
      >
        <p style={{ fontSize: '13px', color: '#ef4444', fontWeight: 600, margin: '0 0 12px' }}>
          ⚠️ ATTENTION: Cette action est IRRÉVERSIBLE
        </p>
        <p style={{ fontSize: '12px', color: '#6b7280', margin: '0 0 8px' }}>
          Vous êtes sur le point de supprimer :
        </p>
        <ul style={{ fontSize: '12px', color: '#6b7280', margin: '0', paddingLeft: '20px', marginBottom: '12px' }}>
          <li>Tous les utilisateurs</li>
          <li>Tous les articles</li>
          <li>Tous les commentaires</li>
          <li>Tous les votes et débats</li>
          <li>Toutes les statistiques</li>
        </ul>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 12px',
            background: '#fef2f2',
            borderRadius: '8px',
            border: '1px solid #fecaca',
          }}
        >
          <input
            type="checkbox"
            id="confirm-delete"
            style={{ cursor: 'pointer' }}
          />
          <label htmlFor="confirm-delete" style={{ fontSize: '12px', color: '#ef4444', fontWeight: 600, cursor: 'pointer' }}>
            Je comprends les conséquences de cette action
          </label>
        </div>
      </AdminModal>
    </div>
  );
}
