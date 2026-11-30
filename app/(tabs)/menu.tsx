import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Collapsible from 'react-native-collapsible';
import { getLivraisons } from '../../services/api';
import Header from '@/components/header-1';

const PRIMARY = '#72815A';
const SECONDARY = '#000';
const LIGHT_GREEN = '#f0f5ed';
const BORDER_LIGHT = '#e8ede5';

type Livraison = {
  id: number;
  plats?: { nom?: string }[];
  user?: { name?: string; telephone?: string };
  adresse_livraison?: string;
  distance?: number | string;
  created_at: string;
  statut?: string;
  latitude?: number | string;
  longitude?: number | string;
  commentaire?: string;
  montant_total?: number;
  frais_livraison?: number;
  type_livraison?: string;
  est_paye?: boolean;
  livraison_id?: number;
  code_validation?: string;
  statut_livraison?: string;
};

const Menu = () => {
  const [livraisons, setLivraisons] = useState<Livraison[]>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchLivraisons = async () => {
    try {
      if (!loading) setRefreshing(true);
      const response = await getLivraisons();
      console.log('Réponse livraisons:', response);
      const mapped = Array.isArray(response)
        ? response.map(livraison => ({
            ...livraison.commande,
            code_validation: livraison.code_validation,
            livraison_id: livraison.id,
            statut_livraison: livraison.statut,
            created_at_livraison: livraison.created_at,
          }))
        : [];
      setLivraisons(mapped);
    } catch {
      setLivraisons([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchLivraisons();
  }, []);

  const toggleCollapse = (index: number) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={PRIMARY} />
        <Text style={styles.loadingText}>Chargement des livraisons...</Text>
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
            <Text style={styles.topBarTitle}>Mes livraisons</Text>
            <Text style={styles.topBarSubtitle}>
              {livraisons.length} {livraisons.length > 1 ? 'livraisons en cours' : 'livraison en cours'}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.reloadButton}
            onPress={fetchLivraisons}
            disabled={refreshing || loading}
          >
            <Text style={styles.reloadButtonText}>
              {refreshing ? '⟳' : '↻'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Liste des livraisons */}
        {livraisons.map((livraison, index) => {
          const isActive = activeIndex === index;
          const platPrincipal = livraison.plats && livraison.plats.length > 0 ? livraison.plats[0] : null;
          
          return (
            <View key={livraison.livraison_id || livraison.code_validation || index} style={styles.cardWrapper}>
              <View style={[styles.card, isActive && styles.cardActive]}>
                <TouchableOpacity
                  onPress={() => toggleCollapse(index)}
                  style={styles.cardHeader}
                  activeOpacity={0.7}
                >
                  {/* Titre avec icône */}
                  <View style={styles.titleRow}>
                    <View style={styles.iconContainer}>
                      <Text style={styles.icon}>🚚</Text>
                    </View>
                    <View style={styles.titleContent}>
                      <Text style={styles.title} numberOfLines={2}>
                        {platPrincipal?.nom || 'Commande en livraison'}
                      </Text>
                      <Text style={styles.clientName}>
                        {livraison.user?.name || 'Client inconnu'}
                      </Text>
                    </View>
                    <View style={styles.arrowContainer}>
                      <Text style={[styles.arrow, isActive && styles.arrowOpen]}>
                        ›
                      </Text>
                    </View>
                  </View>

                  {/* Code de validation en évidence */}
                  {livraison.code_validation && (
                    <View style={styles.codeContainer}>
                      <Text style={styles.codeLabel}>Code de validation</Text>
                      <Text style={styles.codeValue}>{livraison.code_validation}</Text>
                    </View>
                  )}

                  {/* Infos principales */}
                  <View style={styles.infoRow}>
                    <View style={styles.infoBadge}>
                      <Text style={styles.infoBadgeText}>
                        📍 {livraison.distance ? `${livraison.distance} km` : 'N/A'}
                      </Text>
                    </View>
                    <View style={styles.infoBadge}>
                      <Text style={styles.infoBadgeText}>
                        🕐 {new Date(livraison.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                      </Text>
                    </View>
                    <View style={styles.statutBadge}>
                      <Text style={styles.statutText}>
                        🚚 {livraison.statut_livraison || livraison.statut || 'En cours'}
                      </Text>
                    </View>
                  </View>

                  {/* Adresse */}
                  <View style={styles.addressRow}>
                    <Text style={styles.addressText} numberOfLines={2}>
                      📍 {livraison.adresse_livraison || 'Adresse non précisée'}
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
                        <Text style={styles.valueAmount}>{livraison.montant_total} FCFA</Text>
                      </View>
                      <View style={styles.detailRow}>
                        <Text style={styles.label}>Frais de livraison</Text>
                        <Text style={styles.value}>{livraison.frais_livraison} FCFA</Text>
                      </View>
                      <View style={styles.detailRow}>
                        <Text style={styles.label}>Paiement</Text>
                        <View style={[styles.paymentBadge, livraison.est_paye && styles.paymentBadgePaid]}>
                          <Text style={[styles.paymentBadgeText, livraison.est_paye && styles.paymentBadgeTextPaid]}>
                            {livraison.est_paye ? '✓ Payé' : '⊗ Non payé'}
                          </Text>
                        </View>
                      </View>
                    </View>

                    {/* Livraison */}
                    <View style={styles.section}>
                      <Text style={styles.sectionTitle}>📦 Informations de livraison</Text>
                      <View style={styles.detailRow}>
                        <Text style={styles.label}>Type de livraison</Text>
                        <Text style={styles.value}>{livraison.type_livraison || 'Standard'}</Text>
                      </View>
                      {livraison.user?.telephone && (
                        <View style={styles.detailRow}>
                          <Text style={styles.label}>Téléphone</Text>
                          <Text style={styles.valueLink}>
                            {livraison.user.telephone}
                          </Text>
                        </View>
                      )}
                      {livraison.commentaire && (
                        <View style={styles.commentContainer}>
                          <Text style={styles.commentLabel}>💬 Commentaire</Text>
                          <Text style={styles.commentText}>{livraison.commentaire}</Text>
                        </View>
                      )}
                    </View>

                    {/* Plats commandés */}
                    {livraison.plats && livraison.plats.length > 0 && (
                      <View style={styles.section}>
                        <Text style={styles.sectionTitle}>🍽️ Plats commandés</Text>
                        {livraison.plats.map((plat, idx) => (
                          <View key={idx} style={styles.platItem}>
                            <Text style={styles.platBullet}>•</Text>
                            <Text style={styles.platName}>{plat.nom || 'Plat inconnu'}</Text>
                          </View>
                        ))}
                      </View>
                    )}

                    {/* Actions */}
                    <View style={styles.actionsContainer}>
                      {livraison.user?.telephone && (
                        <TouchableOpacity
                          style={[styles.actionButton, styles.phoneButton]}
                          onPress={() => {
                            if (livraison.user?.telephone) {
                              Linking.openURL(`tel:${livraison.user.telephone}`);
                            }
                          }}
                        >
                          <Text style={styles.actionButtonIcon}>📞</Text>
                          <Text style={styles.actionButtonText}>Appeler</Text>
                        </TouchableOpacity>
                      )}

                      {livraison.latitude && livraison.longitude && (
                        <TouchableOpacity
                          style={[styles.actionButton, styles.mapButton]}
                          onPress={() =>
                            Linking.openURL(
                              `https://www.google.com/maps/dir/?api=1&destination=${livraison.latitude},${livraison.longitude}`
                            )
                          }
                        >
                          <Text style={styles.actionButtonIcon}>🗺️</Text>
                          <Text style={styles.actionButtonText}>Itinéraire</Text>
                        </TouchableOpacity>
                      )}

                      <TouchableOpacity
                        style={[styles.actionButton, styles.deliveredButton]}
                        onPress={() => {
                          alert('Commande livrée !');
                          // Ici vous pouvez ajouter la logique pour marquer comme livré
                        }}
                      >
                        <Text style={styles.actionButtonIcon}>✓</Text>
                        <Text style={styles.deliveredButtonText}>Livré</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </Collapsible>
              </View>
            </View>
          );
        })}

        {/* État vide */}
        {livraisons.length === 0 && (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🚚</Text>
            <Text style={styles.emptyTitle}>Aucune livraison en cours</Text>
            <Text style={styles.emptyText}>
              Vos livraisons à effectuer apparaîtront ici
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
  codeContainer: {
    backgroundColor: '#fff3e0',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#ffb74d',
    borderStyle: 'dashed',
  },
  codeLabel: {
    fontSize: 12,
    color: '#e65100',
    fontWeight: '600',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  codeValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#e65100',
    letterSpacing: 4,
    textAlign: 'center',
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
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statutText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1976d2',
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
    lineHeight: 20,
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
  commentContainer: {
    backgroundColor: '#fff9e6',
    padding: 12,
    borderRadius: 10,
    marginTop: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#ffd54f',
  },
  commentLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#f57f17',
    marginBottom: 6,
  },
  commentText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    fontStyle: 'italic',
  },
  platItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    paddingVertical: 4,
  },
  platBullet: {
    fontSize: 20,
    color: PRIMARY,
    marginRight: 10,
    fontWeight: 'bold',
  },
  platName: {
    fontSize: 15,
    color: SECONDARY,
    fontWeight: '500',
    flex: 1,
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
  deliveredButton: {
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
  deliveredButtonText: {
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

export default Menu;