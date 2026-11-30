import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Collapsible from 'react-native-collapsible';
import { getCommandes, prendreLivraison } from '../../services/api';
import Header from '@/components/header-1';

type Plat = {
  nom: string;
};

type Commande = {
  id: number | string;
  plats: Plat[];
  user?: { name?: string; telephone?: string };
  adresse_livraison?: string;
  distance?: number | string;
  created_at: string;
  statut?: string;
  montant_total?: number | string;
  frais_livraison?: number | string;
  type_livraison?: string;
  est_paye?: boolean;
  localisation?: string;
  latitude?: string;
  longitude?: string;
};

const PRIMARY = '#72815A';
const SECONDARY = '#000';
const LIGHT_GREEN = '#f0f5ed';
const BORDER_LIGHT = '#e8ede5';

export default function CommandesScreen() {
  const [commandes, setCommandes] = useState<Commande[]>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchCommandes = async () => {
    try {
      if (!loading) setRefreshing(true);
      const res = await getCommandes();
      setCommandes(Array.isArray(res) ? res : []);
    } catch (err) {
      console.log('Erreur récupération:', err);
      setCommandes([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCommandes();
  }, []);

  const toggleCollapse = (index: number) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={PRIMARY} />
        <Text style={styles.loadingText}>Chargement des commandes...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" translucent={false} backgroundColor={PRIMARY} />
      <Header />
      <ScrollView 
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* En-tête avec compteur et bouton recharger */}
        <View style={styles.topBar}>
          <View>
            <Text style={styles.topBarTitle}>Commandes disponibles</Text>
            <Text style={styles.topBarSubtitle}>
              {commandes.length} {commandes.length > 1 ? 'commandes' : 'commande'}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.reloadButton}
            onPress={fetchCommandes}
            disabled={refreshing || loading}
          >
            <Text style={styles.reloadButtonText}>
              {refreshing ? '⟳' : '↻'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Liste des commandes */}
        {commandes.map((commande, index) => {
          const platPrincipal = commande.plats && commande.plats.length > 0 ? commande.plats[0] : null;
          const isActive = activeIndex === index;
          
          return (
            <View key={commande.id} style={styles.cardWrapper}>
              <View style={[styles.card, isActive && styles.cardActive]}>
                <TouchableOpacity
                  onPress={() => toggleCollapse(index)}
                  style={styles.cardHeader}
                  activeOpacity={0.7}
                >
                  {/* Titre avec icône */}
                  <View style={styles.titleRow}>
                    <View style={styles.iconContainer}>
                      <Text style={styles.icon}>🍽️</Text>
                    </View>
                    <View style={styles.titleContent}>
                      <Text style={styles.title} numberOfLines={2}>
                        {platPrincipal?.nom || 'Plat inconnu'}
                      </Text>
                      <Text style={styles.clientName}>
                        {commande.user?.name || 'Client inconnu'}
                      </Text>
                    </View>
                    <View style={styles.arrowContainer}>
                      <Text style={[styles.arrow, isActive && styles.arrowOpen]}>
                        ›
                      </Text>
                    </View>
                  </View>

                  {/* Infos principales */}
                  <View style={styles.infoRow}>
                    <View style={styles.infoBadge}>
                      <Text style={styles.infoBadgeText}>
                        📍 {commande.distance ? `${commande.distance} km` : 'N/A'}
                      </Text>
                    </View>
                    <View style={styles.infoBadge}>
                      <Text style={styles.infoBadgeText}>
                        🕐 {new Date(commande.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                      </Text>
                    </View>
                    <View style={[
                      styles.statutBadge,
                      commande.statut === 'en_cours' && styles.statutEnCours,
                      commande.statut === 'livré' && styles.statutLivre
                    ]}>
                      <Text style={styles.statutText}>
                        {commande.statut === 'en_cours' ? '🚚 En cours' : 
                         commande.statut === 'livré' ? '✓ Livré' : commande.statut}
                      </Text>
                    </View>
                  </View>

                  {/* Adresse */}
                  <View style={styles.addressRow}>
                    <Text style={styles.addressText} numberOfLines={1}>
                      {commande.adresse_livraison || 'Adresse non précisée'}
                    </Text>
                  </View>
                </TouchableOpacity>

                {/* Détails dépliables */}
                <Collapsible collapsed={!isActive}>
                  <View style={styles.details}>
                    {/* Montants */}
                    <View style={styles.section}>
                      <Text style={styles.sectionTitle}>💰 Détails financiers</Text>
                      <View style={styles.detailRow}>
                        <Text style={styles.label}>Montant total</Text>
                        <Text style={styles.valueAmount}>{commande.montant_total} FCFA</Text>
                      </View>
                      <View style={styles.detailRow}>
                        <Text style={styles.label}>Frais de livraison</Text>
                        <Text style={styles.value}>{commande.frais_livraison} FCFA</Text>
                      </View>
                      <View style={styles.detailRow}>
                        <Text style={styles.label}>Paiement</Text>
                        <View style={[styles.paymentBadge, commande.est_paye && styles.paymentBadgePaid]}>
                          <Text style={[styles.paymentBadgeText, commande.est_paye && styles.paymentBadgeTextPaid]}>
                            {commande.est_paye ? '✓ Payé' : '⊗ Non payé'}
                          </Text>
                        </View>
                      </View>
                    </View>

                    {/* Livraison */}
                    <View style={styles.section}>
                      <Text style={styles.sectionTitle}>📦 Informations de livraison</Text>
                      <View style={styles.detailRow}>
                        <Text style={styles.label}>Type de livraison</Text>
                        <Text style={styles.value}>{commande.type_livraison || 'Standard'}</Text>
                      </View>
                      <View style={styles.detailRow}>
                        <Text style={styles.label}>Téléphone</Text>
                        <Text style={styles.valueLink}>
                          {commande.user?.telephone || 'Non renseigné'}
                        </Text>
                      </View>
                    </View>

                    {/* Actions */}
                    <View style={styles.actionsContainer}>
                      <TouchableOpacity
                        style={[styles.actionButton, styles.phoneButton]}
                        onPress={() => {
                          if (commande.user?.telephone) {
                            Linking.openURL(`tel:${commande.user.telephone}`);
                          }
                        }}
                        disabled={!commande.user?.telephone}
                      >
                        <Text style={styles.actionButtonIcon}>📞</Text>
                        <Text style={styles.actionButtonText}>Appeler</Text>
                      </TouchableOpacity>

                      {commande.latitude && commande.longitude && (
                        <TouchableOpacity
                          style={[styles.actionButton, styles.mapButton]}
                          onPress={() =>
                            Linking.openURL(
                              `https://www.google.com/maps/dir/?api=1&destination=${commande.latitude},${commande.longitude}`
                            )
                          }
                        >
                          <Text style={styles.actionButtonIcon}>🗺️</Text>
                          <Text style={styles.actionButtonText}>Itinéraire</Text>
                        </TouchableOpacity>
                      )}

                      <TouchableOpacity
                        style={[styles.actionButton, styles.takeButton]}
                        onPress={async () => {
                          try {
                            await prendreLivraison(String(commande.id));
                            setCommandes(prev => prev.filter(c => c.id !== commande.id));
                          } catch {
                            alert("Erreur lors de la prise de la livraison");
                          }
                        }}
                      >
                        <Text style={styles.actionButtonIcon}>✓</Text>
                        <Text style={styles.takeButtonText}>Prendre</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </Collapsible>
              </View>
            </View>
          );
        })}

        {/* État vide */}
        {commandes.length === 0 && (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📦</Text>
            <Text style={styles.emptyTitle}>Aucune commande disponible</Text>
            <Text style={styles.emptyText}>
              Les nouvelles commandes apparaîtront ici
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fafbfa',
  },
  container: {
    flex: 1,
    backgroundColor: '#fafbfa',
  },
  contentContainer: {
    padding: 16,
    paddingTop: 60,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fafbfa',
  },
  loadingText: {
    marginTop: 12,
    color: PRIMARY,
    fontSize: 16,
    fontWeight: '500',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingHorizontal: 4,
  },
  topBarTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: SECONDARY,
    marginBottom: 2,
  },
  topBarSubtitle: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  reloadButton: {
    backgroundColor: PRIMARY,
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: PRIMARY,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  reloadButtonText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  cardWrapper: {
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
  },
  cardActive: {
    borderColor: PRIMARY,
    elevation: 6,
    shadowOpacity: 0.12,
  },
  cardHeader: {
    padding: 18,
    backgroundColor: '#fff',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: LIGHT_GREEN,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  icon: {
    fontSize: 24,
  },
  titleContent: {
    flex: 1,
    marginRight: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: SECONDARY,
    marginBottom: 4,
    lineHeight: 22,
  },
  clientName: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  arrowContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: LIGHT_GREEN,
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrow: {
    fontSize: 24,
    color: PRIMARY,
    fontWeight: 'bold',
    transform: [{ rotate: '90deg' }],
  },
  arrowOpen: {
    transform: [{ rotate: '270deg' }],
  },
  infoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  infoBadge: {
    backgroundColor: LIGHT_GREEN,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  infoBadgeText: {
    fontSize: 13,
    color: PRIMARY,
    fontWeight: '600',
  },
  statutBadge: {
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statutEnCours: {
    backgroundColor: '#e8f5e9',
  },
  statutLivre: {
    backgroundColor: '#ffebee',
  },
  statutText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
  },
  addressRow: {
    backgroundColor: LIGHT_GREEN,
    padding: 12,
    borderRadius: 12,
  },
  addressText: {
    fontSize: 14,
    color: PRIMARY,
    fontWeight: '500',
  },
  details: {
    backgroundColor: '#fafbfa',
    padding: 18,
    borderTopWidth: 1,
    borderTopColor: BORDER_LIGHT,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: SECONDARY,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    paddingVertical: 4,
  },
  label: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  value: {
    fontSize: 14,
    color: SECONDARY,
    fontWeight: '600',
  },
  valueAmount: {
    fontSize: 16,
    color: PRIMARY,
    fontWeight: '700',
  },
  valueLink: {
    fontSize: 14,
    color: PRIMARY,
    fontWeight: '600',
  },
  paymentBadge: {
    backgroundColor: '#ffebee',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  paymentBadgePaid: {
    backgroundColor: '#e8f5e9',
  },
  paymentBadgeText: {
    fontSize: 13,
    color: '#c62828',
    fontWeight: '600',
  },
  paymentBadgeTextPaid: {
    color: '#2e7d32',
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  phoneButton: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: PRIMARY,
  },
  mapButton: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: PRIMARY,
  },
  takeButton: {
    backgroundColor: PRIMARY,
  },
  actionButtonIcon: {
    fontSize: 18,
    marginRight: 6,
  },
  actionButtonText: {
    color: PRIMARY,
    fontWeight: '700',
    fontSize: 15,
  },
  takeButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: SECONDARY,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});