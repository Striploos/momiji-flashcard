/* =========================================================================
   NojiFlow i18n — Détection automatique de la langue de l'appareil + 6 langues
   Langues supportées : fr, en, es, de, it, pt (défaut : 'auto')
   ========================================================================= */
(function () {
  const STORAGE_KEY = 'nojiflow_lang';
  const SUPPORTED = ['fr', 'en', 'es', 'de', 'it', 'pt'];
  const LANG_META = {
    fr: { native: 'Français', locale: 'fr-FR', short: 'FR', days: ['L', 'M', 'M', 'J', 'V', 'S', 'D'], title: 'NojiFlow — Flashcards & Répétition Espacée' },
    en: { native: 'English', locale: 'en-US', short: 'EN', days: ['M', 'T', 'W', 'T', 'F', 'S', 'S'], title: 'NojiFlow — Flashcards & Spaced Repetition' },
    es: { native: 'Español', locale: 'es-ES', short: 'ES', days: ['L', 'M', 'X', 'J', 'V', 'S', 'D'], title: 'NojiFlow — Tarjetas y Repetición Espaciada' },
    de: { native: 'Deutsch', locale: 'de-DE', short: 'DE', days: ['M', 'D', 'M', 'D', 'F', 'S', 'S'], title: 'NojiFlow — Karteikarten & Spaced Repetition' },
    it: { native: 'Italiano', locale: 'it-IT', short: 'IT', days: ['L', 'M', 'M', 'G', 'V', 'S', 'D'], title: 'NojiFlow — Flashcard e Ripetizione Dilazionata' },
    pt: { native: 'Português', locale: 'pt-PT', short: 'PT', days: ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'], title: 'NojiFlow — Flashcards e Repetição Espaçada' },
  };

  function detectDeviceLang() {
    const candidates = [];
    try {
      if (Array.isArray(navigator.languages)) candidates.push(...navigator.languages);
      if (navigator.language) candidates.push(navigator.language);
    } catch (e) {}
    for (const raw of candidates) {
      const base = String(raw || '').toLowerCase().split(/[-_]/)[0];
      if (SUPPORTED.includes(base)) return base;
    }
    return 'en';
  }

  let pref = 'auto';
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'auto' || SUPPORTED.includes(saved)) pref = saved;
  } catch (e) {}

  let activeLang = pref === 'auto' ? detectDeviceLang() : pref;

  // Dictionnaire : clé française exacte -> { en, es, de, it, pt }
  const DICT = {
    // En-tête & navigation
    'Aller au contenu principal': { en: 'Skip to main content', es: 'Ir al contenido principal', de: 'Zum Hauptinhalt springen', it: 'Vai al contenuto principale', pt: 'Ir para o conteúdo principal' },
    'Retour au tableau de bord': { en: 'Back to dashboard', es: 'Volver al panel', de: 'Zurück zur Übersicht', it: 'Torna alla dashboard', pt: 'Voltar ao painel' },
    'aujourd’hui': { en: 'today', es: 'hoy', de: 'heute', it: 'oggi', pt: 'hoje' },
    'j': { en: 'd', es: 'd', de: 'T', it: 'g', pt: 'd' },
    'App PC': { en: 'Desktop App', es: 'App PC', de: 'Desktop-App', it: 'App PC', pt: 'App PC' },
    'Importer un CSV': { en: 'Import CSV', es: 'Importar CSV', de: 'CSV importieren', it: 'Importa CSV', pt: 'Importar CSV' },
    'Connexion': { en: 'Sign in', es: 'Iniciar sesión', de: 'Anmelden', it: 'Accedi', pt: 'Entrar' },
    'Accueil': { en: 'Home', es: 'Inicio', de: 'Start', it: 'Home', pt: 'Início' },
    'Retour': { en: 'Back', es: 'Volver', de: 'Zurück', it: 'Indietro', pt: 'Voltar' },
    'Quitter': { en: 'Exit', es: 'Salir', de: 'Beenden', it: 'Esci', pt: 'Sair' },
    'Fermer': { en: 'Close', es: 'Cerrar', de: 'Schließen', it: 'Chiudi', pt: 'Fechar' },
    'Annuler': { en: 'Cancel', es: 'Cancelar', de: 'Abbrechen', it: 'Annulla', pt: 'Cancelar' },
    'Enregistrer': { en: 'Save', es: 'Guardar', de: 'Speichern', it: 'Salva', pt: 'Guardar' },
    'Confirmer': { en: 'Confirm', es: 'Confirmar', de: 'Bestätigen', it: 'Conferma', pt: 'Confirmar' },
    'Supprimer': { en: 'Delete', es: 'Eliminar', de: 'Löschen', it: 'Elimina', pt: 'Eliminar' },
    'Copier': { en: 'Copy', es: 'Copiar', de: 'Kopieren', it: 'Copia', pt: 'Copiar' },
    'Copié': { en: 'Copied', es: 'Copiado', de: 'Kopiert', it: 'Copiato', pt: 'Copiado' },
    'Envoyer': { en: 'Send', es: 'Enviar', de: 'Senden', it: 'Invia', pt: 'Enviar' },
    'Télécharger': { en: 'Download', es: 'Descargar', de: 'Herunterladen', it: 'Scarica', pt: 'Descarregar' },
    'Voir les versions': { en: 'View releases', es: 'Ver versiones', de: 'Versionen ansehen', it: 'Vedi versioni', pt: 'Ver versões' },
    'Remonter en haut': { en: 'Back to top', es: 'Volver arriba', de: 'Nach oben', it: 'Torna su', pt: 'Voltar ao topo' },
    'Contact': { en: 'Contact', es: 'Contacto', de: 'Kontakt', it: 'Contatto', pt: 'Contacto' },
    'Confidentialité & RGPD': { en: 'Privacy & GDPR', es: 'Privacidad y RGPD', de: 'Datenschutz & DSGVO', it: 'Privacy e GDPR', pt: 'Privacidade e RGPD' },
    'Page légale': { en: 'Legal page', es: 'Página legal', de: 'Rechtliches', it: 'Pagina legale', pt: 'Página legal' },
    'Page légale complète': { en: 'Full legal page', es: 'Página legal completa', de: 'Vollständige Datenschutzseite', it: 'Pagina legale completa', pt: 'Página legal completa' },

    // Tableau de bord
    'Reprendre': { en: 'Continue', es: 'Retomar', de: 'Fortsetzen', it: 'Riprendi', pt: 'Retomar' },
    'Paquet en cours': { en: 'Up next', es: 'Mazo actual', de: 'Aktueller Stapel', it: 'Mazzo in corso', pt: 'Baralho atual' },
    'Reprendre la révision': { en: 'Resume study', es: 'Retomar repaso', de: 'Lernen fortsetzen', it: 'Riprendi ripasso', pt: 'Retomar revisão' },
    'Voir les cartes': { en: 'View cards', es: 'Ver tarjetas', de: 'Karten ansehen', it: 'Vedi carte', pt: 'Ver cartões' },
    'Tout est à jour': { en: 'All caught up', es: 'Todo al día', de: 'Alles erledigt', it: 'Tutto aggiornato', pt: 'Tudo em dia' },
    'Rien à réviser pour aujourd’hui': { en: 'Nothing left to review today', es: 'Nada por repasar hoy', de: 'Heute nichts mehr zu lernen', it: 'Niente da ripassare oggi', pt: 'Nada para rever hoje' },
    'Vos paquets': { en: 'Your decks', es: 'Tus mazos', de: 'Deine Stapel', it: 'I tuoi mazzi', pt: 'Os seus baralhos' },
    'Générer avec l’IA': { en: 'Generate with AI', es: 'Generar con IA', de: 'Mit KI erstellen', it: 'Genera con IA', pt: 'Gerar com IA' },
    'Ajouter une carte': { en: 'Add card', es: 'Añadir tarjeta', de: 'Karte hinzufügen', it: 'Aggiungi carta', pt: 'Adicionar cartão' },
    'Plus': { en: 'More', es: 'Más', de: 'Mehr', it: 'Altro', pt: 'Mais' },
    'Créer un dossier': { en: 'Create folder', es: 'Crear carpeta', de: 'Ordner erstellen', it: 'Crea cartella', pt: 'Criar pasta' },
    'Créer un paquet': { en: 'Create deck', es: 'Crear mazo', de: 'Stapel erstellen', it: 'Crea mazzo', pt: 'Criar baralho' },
    'À jour': { en: 'Up to date', es: 'Al día', de: 'Aktuell', it: 'Aggiornato', pt: 'Em dia' },
    'Paquet vide': { en: 'Empty deck', es: 'Mazo vacío', de: 'Leerer Stapel', it: 'Mazzo vuoto', pt: 'Baralho vazio' },
    'Partagé': { en: 'Shared', es: 'Compartido', de: 'Geteilt', it: 'Condiviso', pt: 'Partilhado' },
    'Paquet partagé': { en: 'Shared deck', es: 'Mazo compartido', de: 'Geteilter Stapel', it: 'Mazzo condiviso', pt: 'Baralho partilhado' },
    'Paquet': { en: 'Deck', es: 'Mazo', de: 'Stapel', it: 'Mazzo', pt: 'Baralho' },
    'Carte': { en: 'Card', es: 'Tarjeta', de: 'Karte', it: 'Carta', pt: 'Cartão' },
    'Sans dossier': { en: 'No folder', es: 'Sin carpeta', de: 'Ohne Ordner', it: 'Senza cartella', pt: 'Sem pasta' },
    '+ Paquet': { en: '+ Deck', es: '+ Mazo', de: '+ Stapel', it: '+ Mazzo', pt: '+ Baralho' },
    'Renommer': { en: 'Rename', es: 'Renombrar', de: 'Umbenennen', it: 'Rinomina', pt: 'Renomear' },
    'Gérer les cartes': { en: 'Manage cards', es: 'Gestionar tarjetas', de: 'Karten verwalten', it: 'Gestisci carte', pt: 'Gerir cartões' },
    'Révision libre, ordre aléatoire': { en: 'Free study, shuffled', es: 'Repaso libre, aleatorio', de: 'Freies Lernen, gemischt', it: 'Ripasso libero, casuale', pt: 'Revisão livre, aleatória' },
    'Révision libre': { en: 'Free study', es: 'Repaso libre', de: 'Freies Lernen', it: 'Ripasso libero', pt: 'Revisão livre' },
    'Mode Révision Libre': { en: 'Free Study Mode', es: 'Modo Repaso Libre', de: 'Freier Lernmodus', it: 'Modalità Ripasso Libero', pt: 'Modo Revisão Livre' },
    'Exporter en CSV': { en: 'Export CSV', es: 'Exportar CSV', de: 'Als CSV exportieren', it: 'Esporta CSV', pt: 'Exportar CSV' },
    'Partager': { en: 'Share', es: 'Compartir', de: 'Teilen', it: 'Condividi', pt: 'Partilhar' },
    'Rechercher un paquet ou une carte…': { en: 'Search decks or cards…', es: 'Buscar mazos o tarjetas…', de: 'Stapel oder Karten suchen…', it: 'Cerca mazzi o carte…', pt: 'Pesquisar baralhos ou cartões…' },
    'Rechercher une question ou une réponse...': { en: 'Search a question or answer…', es: 'Buscar pregunta o respuesta…', de: 'Frage oder Antwort suchen…', it: 'Cerca domanda o risposta…', pt: 'Pesquisar pergunta ou resposta…' },
    'Aucun paquet ni carte ne correspond à cette recherche.': { en: 'No matching decks or cards.', es: 'Ningún mazo ni tarjeta coincide.', de: 'Keine passenden Stapel oder Karten.', it: 'Nessun mazzo o carta trovata.', pt: 'Nenhum baralho ou cartão encontrado.' },
    'Aucun paquet pour le moment': { en: 'No decks yet', es: 'Aún no hay mazos', de: 'Noch keine Stapel', it: 'Nessun mazzo ancora', pt: 'Ainda sem baralhos' },
    'Créez un paquet personnalisé ou importez directement vos flashcards depuis un fichier CSV.': { en: 'Create a custom deck or import your flashcards directly from a CSV file.', es: 'Crea un mazo personalizado o importa tus tarjetas directamente desde un archivo CSV.', de: 'Erstelle einen eigenen Stapel oder importiere Karteikarten direkt aus einer CSV-Datei.', it: 'Crea un mazzo personalizzato o importa le tue flashcard da un file CSV.', pt: 'Crie um baralho personalizado ou importe os seus cartões de um ficheiro CSV.' },
    'Ouverture de votre bibliothèque et vérification de la synchronisation…': { en: 'Opening your library and checking sync…', es: 'Abriendo tu biblioteca y comprobando la sincronización…', de: 'Bibliothek wird geöffnet und Synchronisierung geprüft…', it: 'Apertura della libreria e verifica sincronizzazione…', pt: 'A abrir a biblioteca e a verificar a sincronização…' },

    // Gestion d'un paquet
    'Renommer le paquet': { en: 'Rename deck', es: 'Renombrar mazo', de: 'Stapel umbenennen', it: 'Rinomina mazzo', pt: 'Renomear baralho' },
    'Révision aléatoire': { en: 'Random study', es: 'Repaso aleatorio', de: 'Zufälliges Lernen', it: 'Ripasso casuale', pt: 'Revisão aleatória' },
    'Réinitialiser la progression': { en: 'Reset progress', es: 'Reiniciar progreso', de: 'Fortschritt zurücksetzen', it: 'Reimposta progressi', pt: 'Repor progresso' },
    'Dossier': { en: 'Folder', es: 'Carpeta', de: 'Ordner', it: 'Cartella', pt: 'Pasta' },
    'Aucun': { en: 'None', es: 'Ninguno', de: 'Keiner', it: 'Nessuna', pt: 'Nenhum' },
    '+ Nouveau dossier…': { en: '+ New folder…', es: '+ Nueva carpeta…', de: '+ Neuer Ordner…', it: '+ Nuova cartella…', pt: '+ Nova pasta…' },
    'Cartes du paquet': { en: 'Deck cards', es: 'Tarjetas del mazo', de: 'Karten im Stapel', it: 'Carte del mazzo', pt: 'Cartões do baralho' },
    'Le plus récent': { en: 'Newest first', es: 'Más recientes', de: 'Neueste zuerst', it: 'Più recenti', pt: 'Mais recentes' },
    'Le plus ancien': { en: 'Oldest first', es: 'Más antiguos', de: 'Älteste zuerst', it: 'Più vecchie', pt: 'Mais antigos' },
    'Prochaine révision': { en: 'Next review', es: 'Próximo repaso', de: 'Nächste Wiederholung', it: 'Prossimo ripasso', pt: 'Próxima revisão' },
    'Filtres': { en: 'Filters', es: 'Filtros', de: 'Filter', it: 'Filtri', pt: 'Filtros' },
    'Filtres · 1': { en: 'Filters · 1', es: 'Filtros · 1', de: 'Filter · 1', it: 'Filtri · 1', pt: 'Filtros · 1' },
    'À étudier': { en: 'New', es: 'Nuevas', de: 'Neu', it: 'Nuove', pt: 'Novos' },
    'En cours': { en: 'Learning', es: 'Aprendiendo', de: 'In Arbeit', it: 'In corso', pt: 'A aprender' },
    'Maîtrisées': { en: 'Mastered', es: 'Dominadas', de: 'Gemeistert', it: 'Padroneggiate', pt: 'Dominados' },
    'Gelées': { en: 'Frozen', es: 'Pausadas', de: 'Pausiert', it: 'Congelate', pt: 'Congelados' },
    'Gelée': { en: 'Frozen', es: 'Pausada', de: 'Pausiert', it: 'Congelata', pt: 'Congelado' },
    'Aujourd’hui': { en: 'Today', es: 'Hoy', de: 'Heute', it: 'Oggi', pt: 'Hoje' },
    '★ Prioritaire': { en: '★ Priority', es: '★ Prioritaria', de: '★ Priorität', it: '★ Prioritaria', pt: '★ Prioritário' },
    'Éditer': { en: 'Edit', es: 'Editar', de: 'Bearbeiten', it: 'Modifica', pt: 'Editar' },
    'Prioriser': { en: 'Prioritize', es: 'Priorizar', de: 'Priorisieren', it: 'Dai priorità', pt: 'Priorizar' },
    'Retirer la priorité': { en: 'Remove priority', es: 'Quitar prioridad', de: 'Priorität entfernen', it: 'Rimuovi priorità', pt: 'Remover prioridade' },
    'Geler': { en: 'Freeze', es: 'Pausar', de: 'Pausieren', it: 'Congela', pt: 'Congelar' },
    'Dégeler': { en: 'Unfreeze', es: 'Reanudar', de: 'Aktivieren', it: 'Scongela', pt: 'Descongelar' },
    'Supprimer la carte': { en: 'Delete card', es: 'Eliminar tarjeta', de: 'Karte löschen', it: 'Elimina carta', pt: 'Eliminar cartão' },
    'Relire en révision libre': { en: 'Free study review', es: 'Repaso libre', de: 'Frei wiederholen', it: 'Rileggi in ripasso libero', pt: 'Rever em modo livre' },
    'Ajouter des cartes': { en: 'Add cards', es: 'Añadir tarjetas', de: 'Karten hinzufügen', it: 'Aggiungi carte', pt: 'Adicionar cartões' },
    'Ce paquet est encore vide. Ajoutez votre première flashcard.': { en: 'This deck is empty. Add your first flashcard.', es: 'Este mazo está vacío. Añade tu primera tarjeta.', de: 'Dieser Stapel ist leer. Füge deine erste Karte hinzu.', it: 'Questo mazzo è vuoto. Aggiungi la tua prima flashcard.', pt: 'Este baralho está vazio. Adicione o primeiro cartão.' },
    'Aucune carte ne correspond à votre recherche.': { en: 'No cards match your search.', es: 'Ninguna tarjeta coincide con tu búsqueda.', de: 'Keine Karte passt zu deiner Suche.', it: 'Nessuna carta corrisponde alla ricerca.', pt: 'Nenhum cartão corresponde à pesquisa.' },

    // Session de révision
    'Question': { en: 'Question', es: 'Pregunta', de: 'Frage', it: 'Domanda', pt: 'Pergunta' },
    'Réponse': { en: 'Answer', es: 'Respuesta', de: 'Antwort', it: 'Risposta', pt: 'Resposta' },
    'réponse': { en: 'answer', es: 'respuesta', de: 'Antwort', it: 'risposta', pt: 'resposta' },
    'Nouvelle': { en: 'New', es: 'Nueva', de: 'Neu', it: 'Nuova', pt: 'Novo' },
    'En apprentissage': { en: 'Learning', es: 'Aprendiendo', de: 'Lernphase', it: 'In apprendimento', pt: 'A aprender' },
    'À réapprendre': { en: 'Relearning', es: 'Reaprendiendo', de: 'Neu lernen', it: 'Da ripassare', pt: 'A reaprender' },
    'Révision': { en: 'Review', es: 'Repaso', de: 'Wiederholung', it: 'Ripasso', pt: 'Revisão' },
    'Touchez la page pour lire la réponse': { en: 'Tap the page to reveal the answer', es: 'Toca la página para ver la respuesta', de: 'Tippe auf die Seite, um die Antwort zu sehen', it: 'Tocca la pagina per leggere la risposta', pt: 'Toque na página para ver a resposta' },
    'Lire la réponse': { en: 'Show answer', es: 'Mostrar respuesta', de: 'Antwort zeigen', it: 'Mostra risposta', pt: 'Mostrar resposta' },
    'À revoir': { en: 'Again', es: 'Repetir', de: 'Nochmal', it: 'Ripeti', pt: 'Repetir' },
    'Difficile': { en: 'Hard', es: 'Difícil', de: 'Schwer', it: 'Difficile', pt: 'Difícil' },
    'Bien': { en: 'Good', es: 'Bien', de: 'Gut', it: 'Bene', pt: 'Bom' },
    'Facile': { en: 'Easy', es: 'Fácil', de: 'Leicht', it: 'Facile', pt: 'Fácil' },
    'Acquis': { en: 'Got it', es: 'Sabida', de: 'Gewusst', it: 'Acquisita', pt: 'Sabido' },
    'remettre dans la file': { en: 'put back in queue', es: 'volver a la cola', de: 'zurück in Warteschlange', it: 'rimetti in coda', pt: 'voltar à fila' },
    'carte suivante': { en: 'next card', es: 'siguiente tarjeta', de: 'nächste Karte', it: 'carta successiva', pt: 'próximo cartão' },
    '— Fin du chapitre —': { en: '— End of chapter —', es: '— Fin del capítulo —', de: '— Ende des Kapitels —', it: '— Fine del capitolo —', pt: '— Fim do capítulo —' },
    'Révision libre terminée': { en: 'Free study complete', es: 'Repaso libre terminado', de: 'Freies Lernen beendet', it: 'Ripasso libero completato', pt: 'Revisão livre concluída' },
    'Paquet terminé pour aujourd’hui': { en: 'Deck finished for today', es: 'Mazo completado por hoy', de: 'Stapel für heute fertig', it: 'Mazzo completato per oggi', pt: 'Baralho concluído por hoje' },
    'Vous avez revu toutes les cartes prévues pour le moment.': { en: 'You have reviewed all scheduled cards for now.', es: 'Has repasado todas las tarjetas previstas por ahora.', de: 'Du hast alle fälligen Karten für jetzt gelernt.', it: 'Hai ripassato tutte le carte previste per ora.', pt: 'Reviu todos os cartões previstos por agora.' },
    'Aucune carte n’est due pour le moment dans ce paquet.': { en: 'No cards are due right now in this deck.', es: 'No hay tarjetas pendientes en este mazo.', de: 'In diesem Stapel sind derzeit keine Karten fällig.', it: 'Nessuna carta in scadenza in questo mazzo.', pt: 'Não há cartões pendentes neste baralho.' },
    'réussies': { en: 'correct', es: 'acertadas', de: 'richtig', it: 'corrette', pt: 'corretos' },
    'de série': { en: 'streak', es: 'racha', de: 'Serie', it: 'serie', pt: 'sequência' },
    'Retour au paquet': { en: 'Back to deck', es: 'Volver al mazo', de: 'Zurück zum Stapel', it: 'Torna al mazzo', pt: 'Voltar ao baralho' },
    'Prochaine carte bientôt prête': { en: 'Next card ready soon', es: 'Próxima tarjeta pronto', de: 'Nächste Karte bald bereit', it: 'Prossima carta quasi pronta', pt: 'Próximo cartão quase pronto' },
    'Réviser sans attendre': { en: 'Study now', es: 'Repasar sin esperar', de: 'Sofort weiterlernen', it: 'Ripassa subito', pt: 'Rever sem esperar' },
    'Revenir plus tard': { en: 'Come back later', es: 'Volver más tarde', de: 'Später wiederkommen', it: 'Torna più tardi', pt: 'Voltar mais tarde' },

    // Menu utilisateur & sous-menus
    'Session locale': { en: 'Local session', es: 'Sesión local', de: 'Lokale Sitzung', it: 'Sessione locale', pt: 'Sessão local' },
    'Synchronisé': { en: 'Synced', es: 'Sincronizado', de: 'Synchronisiert', it: 'Sincronizzato', pt: 'Sincronizado' },
    'Synchronisation…': { en: 'Syncing…', es: 'Sincronizando…', de: 'Synchronisiere…', it: 'Sincronizzazione…', pt: 'A sincronizar…' },
    'Mode local': { en: 'Local mode', es: 'Modo local', de: 'Lokaler Modus', it: 'Modalità locale', pt: 'Modo local' },
    'Erreur synchro': { en: 'Sync error', es: 'Error de sinc.', de: 'Sync-Fehler', it: 'Errore sync', pt: 'Erro de sinc.' },
    'Connectez-vous ou créez un compte gratuit pour retrouver vos flashcards sur ordinateur, tablette et téléphone.': { en: 'Sign in or create a free account to sync your flashcards across desktop, tablet, and phone.', es: 'Inicia sesión o crea una cuenta gratuita para sincronizar tus tarjetas en PC, tablet y móvil.', de: 'Melde dich an oder erstelle ein kostenloses Konto, um deine Karten auf allen Geräten zu synchronisieren.', it: 'Accedi o crea un account gratuito per sincronizzare le tue flashcard su PC, tablet e telefono.', pt: 'Inicie sessão ou crie uma conta gratuita para sincronizar os cartões em todos os dispositivos.' },
    'Se connecter / Créer un compte': { en: 'Sign in / Create account', es: 'Iniciar sesión / Registrarse', de: 'Anmelden / Konto erstellen', it: 'Accedi / Crea account', pt: 'Entrar / Criar conta' },
    'Identifiant utilisateur': { en: 'User ID', es: 'ID de usuario', de: 'Benutzer-ID', it: 'ID utente', pt: 'ID de utilizador' },
    'Mon profil': { en: 'My profile', es: 'Mi perfil', de: 'Mein Profil', it: 'Il mio profilo', pt: 'O meu perfil' },
    'Rejoindre un paquet': { en: 'Join deck', es: 'Unirse a mazo', de: 'Stapel beitreten', it: 'Unisciti al mazzo', pt: 'Aderir a baralho' },
    'Notifications': { en: 'Notifications', es: 'Notificaciones', de: 'Mitteilungen', it: 'Notifiche', pt: 'Notificações' },
    'Effets sonores': { en: 'Sound effects', es: 'Efectos de sonido', de: 'Soundeffekte', it: 'Effetti sonori', pt: 'Efeitos sonoros' },
    'Modifier le thème': { en: 'Appearance & theme', es: 'Cambiar tema', de: 'Design & Thema', it: 'Modifica tema', pt: 'Alterar tema' },
    'Langue': { en: 'Language', es: 'Idioma', de: 'Sprache', it: 'Lingua', pt: 'Idioma' },
    'Thème': { en: 'Theme', es: 'Tema', de: 'Thema', it: 'Tema', pt: 'Tema' },
    'Aide, raccourcis & légal': { en: 'Help, shortcuts & legal', es: 'Ayuda, atajos y legal', de: 'Hilfe, Kürzel & Rechtliches', it: 'Aiuto, scorciatoie e note legali', pt: 'Ajuda, atalhos e legal' },
    'Aide, contact & légal': { en: 'Help, contact & legal', es: 'Ayuda, contacto y legal', de: 'Hilfe, Kontakt & Rechtliches', it: 'Aiuto, contatti e note legali', pt: 'Ajuda, contacto e legal' },
    'Aide & légal': { en: 'Help & legal', es: 'Ayuda y legal', de: 'Hilfe & Rechtliches', it: 'Aiuto e note legali', pt: 'Ajuda e legal' },
    'Changer de compte': { en: 'Switch account', es: 'Cambiar de cuenta', de: 'Konto wechseln', it: 'Cambia account', pt: 'Mudar de conta' },
    'Se déconnecter': { en: 'Sign out', es: 'Cerrar sesión', de: 'Abmelden', it: 'Esci', pt: 'Terminar sessão' },
    'Passer en mode local': { en: 'Switch to local mode', es: 'Pasar a modo local', de: 'In lokalen Modus wechseln', it: 'Passa a modalità locale', pt: 'Mudar para modo local' },
    'Compte personnel synchronisé': { en: 'Personal synced account', es: 'Cuenta personal sincronizada', de: 'Synchronisiertes Konto', it: 'Account personale sincronizzato', pt: 'Conta pessoal sincronizada' },

    // Sous-menu Langue
    'Langue de l’interface': { en: 'Interface language', es: 'Idioma de la interfaz', de: 'App-Sprache', it: 'Lingua dell’interfaccia', pt: 'Idioma da interface' },
    'Automatique (appareil)': { en: 'Automatic (device)', es: 'Automático (dispositivo)', de: 'Automatisch (Gerät)', it: 'Automatica (dispositivo)', pt: 'Automático (dispositivo)' },
    'Adapte la langue à votre appareil': { en: 'Matches your device language', es: 'Se adapta al idioma de tu dispositivo', de: 'Passt sich an dein Gerät an', it: 'Si adatta alla lingua del dispositivo', pt: 'Adapta-se ao idioma do dispositivo' },

    // Sous-menu Notifications
    'Rappels de révision': { en: 'Study reminders', es: 'Recordatorios de estudio', de: 'Lernerinnerungen', it: 'Promemoria di studio', pt: 'Lembretes de revisão' },
    'Désactivées': { en: 'Off', es: 'Desactivadas', de: 'Aus', it: 'Disattivate', pt: 'Desativadas' },
    'Désactivés': { en: 'Off', es: 'Desactivados', de: 'Aus', it: 'Disattivati', pt: 'Desativados' },
    'Activés — désactivables en 1 clic': { en: 'On — 1-click toggle off', es: 'Activados — 1 clic para desactivar', de: 'Aktiv — mit 1 Klick deaktivierbar', it: 'Attivi — disattivabili in 1 clic', pt: 'Ativos — desativáveis em 1 clique' },
    'Mode de rappel': { en: 'Reminder mode', es: 'Modo de recordatorio', de: 'Erinnerungsmodus', it: 'Modalità promemoria', pt: 'Modo de lembrete' },
    'Rappels quotidiens (par défaut)': { en: 'Daily reminders (default)', es: 'Recordatorios diarios (por defecto)', de: 'Tägliche Erinnerungen (Standard)', it: 'Promemoria giornalieri (predefinito)', pt: 'Lembretes diários (predefinido)' },
    'Dès qu’il y a des cartes à réviser': { en: 'As soon as cards are due', es: 'En cuanto haya tarjetas pendientes', de: 'Sobald Karten fällig sind', it: 'Appena ci sono carte da ripassare', pt: 'Assim que houver cartões por rever' },
    'Dès qu’il y a des cartes': { en: 'When cards are due', es: 'Al haber tarjetas', de: 'Bei fälligen Karten', it: 'Appena ci sono carte', pt: 'Ao haver cartões' },
    'Envoie une alerte dès qu’une carte devient due.': { en: 'Alerts you as soon as a card becomes due.', es: 'Te avisa en cuanto vence una tarjeta.', de: 'Benachrichtigt dich, sobald eine Karte fällig wird.', it: 'Invia un avviso appena una carta diventa disponibile.', pt: 'Envia um alerta assim que um cartão fica pendente.' },
    'Fréquence par jour': { en: 'Daily frequency', es: 'Frecuencia diaria', de: 'Häufigkeit pro Tag', it: 'Frequenza giornaliera', pt: 'Frequência diária' },
    'À partir de': { en: 'From', es: 'Desde', de: 'Ab', it: 'Dalle', pt: 'A partir das' },
    'Jusqu’à (max)': { en: 'Until (max)', es: 'Hasta (máx.)', de: 'Bis (max.)', it: 'Fino alle (max)', pt: 'Até (máx.)' },
    'Paquet rappelé': { en: 'Target deck', es: 'Mazo recordado', de: 'Zielstapel', it: 'Mazzo promemoria', pt: 'Baralho alvo' },
    'Automatique (un paquet à réviser)': { en: 'Automatic (a deck due for review)', es: 'Automático (un mazo por repasar)', de: 'Automatisch (fälliger Stapel)', it: 'Automatico (un mazzo da ripassare)', pt: 'Automático (um baralho a rever)' },
    'Tester une notification maintenant': { en: 'Send test notification now', es: 'Probar notificación ahora', de: 'Test-Mitteilung senden', it: 'Invia notifica di prova', pt: 'Testar notificação agora' },

    // Sous-menu Sons
    'Sons de l’interface (UISFX)': { en: 'Interface sounds (UISFX)', es: 'Sonidos de interfaz (UISFX)', de: 'Oberflächen-Sounds (UISFX)', it: 'Suoni interfaccia (UISFX)', pt: 'Sons da interface (UISFX)' },
    'Activés — bouton rapide en haut à droite': { en: 'On — quick toggle top right', es: 'Activados — botón rápido arriba a la derecha', de: 'Aktiv — Schnellschalter oben rechts', it: 'Attivi — pulsante rapido in alto a destra', pt: 'Ativos — botão rápido no topo direito' },
    'Suivre le mode sourdine': { en: 'Follow device silent mode', es: 'Seguir modo silencio', de: 'Stummmodus des Geräts folgen', it: 'Segui modalità silenziosa', pt: 'Seguir modo silêncio' },
    'Coupe les sons si l’appareil est en silencieux / vibreur.': { en: 'Mutes sounds when your device is on silent or vibrate.', es: 'Silencia los sonidos si el dispositivo está en silencio o vibración.', de: 'Schaltet Sounds bei Stumm- oder Vibrationsmodus aus.', it: 'Disattiva i suoni se il dispositivo è in silenzioso o vibrazione.', pt: 'Desativa os sons quando o dispositivo está em silêncio ou vibração.' },
    'Mode sourdine actif': { en: 'Silent mode active', es: 'Modo silencio activo', de: 'Stummmodus aktiv', it: 'Modalità silenziosa attiva', pt: 'Modo silêncio ativo' },
    'Style sonore': { en: 'Sound style', es: 'Estilo sonoro', de: 'Klangstil', it: 'Stile sonoro', pt: 'Estilo sonoro' },
    'Doux': { en: 'Soft', es: 'Suave', de: 'Sanft', it: 'Morbido', pt: 'Suave' },
    'Tactile et discret': { en: 'Tactile & subtle', es: 'Táctil y discreto', de: 'Taktil & dezent', it: 'Tattile e discreto', pt: 'Tátil e discreto' },
    'Minimal': { en: 'Minimal', es: 'Minimalista', de: 'Minimal', it: 'Minimale', pt: 'Minimal' },
    'Sec et moderne': { en: 'Crisp & modern', es: 'Nítido y moderno', de: 'Klar & modern', it: 'Nitido e moderno', pt: 'Nítido e moderno' },
    'Mécanique': { en: 'Mechanical', es: 'Mecánico', de: 'Mechanisch', it: 'Meccanico', pt: 'Mecânico' },
    'Clic précis': { en: 'Precise click', es: 'Clic preciso', de: 'Präziser Klick', it: 'Clic preciso', pt: 'Clique preciso' },
    'Zen': { en: 'Zen', es: 'Zen', de: 'Zen', it: 'Zen', pt: 'Zen' },
    'Organique et calme': { en: 'Organic & calm', es: 'Orgánico y calmo', de: 'Organisch & ruhig', it: 'Organico e calmo', pt: 'Orgânico e calmo' },
    'Volume': { en: 'Volume', es: 'Volumen', de: 'Lautstärke', it: 'Volume', pt: 'Volume' },
    'Écouter un aperçu': { en: 'Play preview', es: 'Escuchar vista previa', de: 'Vorschau abspielen', it: 'Ascolta anteprima', pt: 'Ouvir pré-visualização' },

    // Thèmes
    'En mode clair': { en: 'Light mode', es: 'Modo claro', de: 'Heller Modus', it: 'Modalità chiara', pt: 'Modo claro' },
    'En mode sombre': { en: 'Dark mode', es: 'Modo oscuro', de: 'Dunkler Modus', it: 'Modalità scura', pt: 'Modo escuro' },
    'Actif': { en: 'Active', es: 'Activo', de: 'Aktiv', it: 'Attivo', pt: 'Ativo' },
    'Activer': { en: 'Enable', es: 'Activar', de: 'Aktivieren', it: 'Attiva', pt: 'Ativar' },
    'Original': { en: 'Original', es: 'Original', de: 'Original', it: 'Originale', pt: 'Original' },
    'Papier': { en: 'Paper', es: 'Papel', de: 'Papier', it: 'Carta', pt: 'Papel' },
    'Tranquille': { en: 'Quiet', es: 'Tranquilo', de: 'Ruhig', it: 'Quiet', pt: 'Tranquilo' },
    'Calme': { en: 'Calm', es: 'Calma', de: 'Sanft', it: 'Calma', pt: 'Calma' },
    'Concentration': { en: 'Focus', es: 'Enfoque', de: 'Fokus', it: 'Focus', pt: 'Foco' },
    'Gras': { en: 'Bold', es: 'Negrita', de: 'Fett', it: 'Grassetto', pt: 'Negrito' },

    // Aide, Modales & Formulaires
    'Raccourcis souris & clavier': { en: 'Mouse & keyboard shortcuts', es: 'Atajos de ratón y teclado', de: 'Maus- & Tastaturkürzel', it: 'Scorciatoie mouse e tastiera', pt: 'Atalhos de rato e teclado' },
    'Questions fréquentes (FAQ)': { en: 'Frequently Asked Questions', es: 'Preguntas frecuentes (FAQ)', de: 'Häufige Fragen (FAQ)', it: 'Domande frequenti (FAQ)', pt: 'Perguntas frequentes (FAQ)' },
    'Questions fréquentes': { en: 'Frequently Asked Questions', es: 'Preguntas frecuentes', de: 'Häufige Fragen', it: 'Domande frequenti', pt: 'Perguntas frequentes' },
    'Contacter NojiFlow': { en: 'Contact NojiFlow', es: 'Contactar con NojiFlow', de: 'NojiFlow kontaktieren', it: 'Contatta NojiFlow', pt: 'Contactar NojiFlow' },
    'Connexion à NojiFlow': { en: 'Sign in to NojiFlow', es: 'Iniciar sesión en NojiFlow', de: 'Bei NojiFlow anmelden', it: 'Accedi a NojiFlow', pt: 'Entrar no NojiFlow' },
    'Créer un compte gratuit': { en: 'Create a free account', es: 'Crear cuenta gratuita', de: 'Kostenloses Konto erstellen', it: 'Crea un account gratuito', pt: 'Criar conta gratuita' },
    'Réinitialiser le mot de passe': { en: 'Reset password', es: 'Restablecer contraseña', de: 'Passwort zurücksetzen', it: 'Reimposta password', pt: 'Repor palavra-passe' },
    'Se connecter': { en: 'Sign in', es: 'Iniciar sesión', de: 'Anmelden', it: 'Accedi', pt: 'Entrar' },
    'Créer un compte': { en: 'Sign up', es: 'Crear cuenta', de: 'Registrieren', it: 'Registrati', pt: 'Criar conta' },
    'Créer mon compte': { en: 'Create my account', es: 'Crear mi cuenta', de: 'Konto erstellen', it: 'Crea il mio account', pt: 'Criar a minha conta' },
    'Adresse e-mail': { en: 'Email address', es: 'Correo electrónico', de: 'E-Mail-Adresse', it: 'Indirizzo email', pt: 'Endereço de e-mail' },
    'Mot de passe': { en: 'Password', es: 'Contraseña', de: 'Passwort', it: 'Password', pt: 'Palavra-passe' },
    'Mot de passe oublié ?': { en: 'Forgot password?', es: '¿Olvidaste tu contraseña?', de: 'Passwort vergessen?', it: 'Password dimenticata?', pt: 'Esqueceu a palavra-passe?' },
    'Continuer avec Google': { en: 'Continue with Google', es: 'Continuar con Google', de: 'Mit Google fortfahren', it: 'Continua con Google', pt: 'Continuar com o Google' },
    'Continuer sans compte (mode local uniquement)': { en: 'Continue without account (local only)', es: 'Continuar sin cuenta (solo local)', de: 'Ohne Konto fortfahren (nur lokal)', it: 'Continua senza account (solo locale)', pt: 'Continuar sem conta (apenas local)' },
    'ou': { en: 'or', es: 'o', de: 'oder', it: 'o', pt: 'ou' },
    'Créer un nouveau paquet': { en: 'Create a new deck', es: 'Crear nuevo mazo', de: 'Neuen Stapel erstellen', it: 'Crea nuovo mazzo', pt: 'Criar novo baralho' },
    'Nom du paquet': { en: 'Deck name', es: 'Nombre del mazo', de: 'Stapelname', it: 'Nome del mazzo', pt: 'Nome do baralho' },
    'Ajouter une flashcard': { en: 'Add flashcard', es: 'Añadir tarjeta', de: 'Karteikarte hinzufügen', it: 'Aggiungi flashcard', pt: 'Adicionar flashcard' },
    'Modifier la flashcard': { en: 'Edit flashcard', es: 'Editar tarjeta', de: 'Karteikarte bearbeiten', it: 'Modifica flashcard', pt: 'Editar flashcard' },
    'Recto (Question)': { en: 'Front (Question)', es: 'Anverso (Pregunta)', de: 'Vorderseite (Frage)', it: 'Fronte (Domanda)', pt: 'Frente (Pergunta)' },
    'Verso (Réponse)': { en: 'Back (Answer)', es: 'Reverso (Respuesta)', de: 'Rückseite (Antwort)', it: 'Retro (Risposta)', pt: 'Verso (Resposta)' },
    'Ajouter': { en: 'Add', es: 'Añadir', de: 'Hinzufügen', it: 'Aggiungi', pt: 'Adicionar' },
    'Ajouter + autre': { en: 'Add + another', es: 'Añadir + otra', de: 'Hinzufügen + neu', it: 'Aggiungi + altra', pt: 'Adicionar + outro' },
    'Image': { en: 'Image', es: 'Imagen', de: 'Bild', it: 'Immagine', pt: 'Imagem' },
    'Dessin': { en: 'Drawing', es: 'Dibujo', de: 'Zeichnung', it: 'Disegno', pt: 'Desenho' },
    'Générer des flashcards avec l’IA': { en: 'Generate flashcards with AI', es: 'Generar tarjetas con IA', de: 'Karten mit KI erstellen', it: 'Genera flashcard con IA', pt: 'Gerar cartões com IA' },
    'Générer': { en: 'Generate', es: 'Generar', de: 'Erstellen', it: 'Genera', pt: 'Gerar' },
    'Importer des flashcards (CSV)': { en: 'Import flashcards (CSV)', es: 'Importar tarjetas (CSV)', de: 'Karten importieren (CSV)', it: 'Importa flashcard (CSV)', pt: 'Importar cartões (CSV)' },
    'Importer les cartes': { en: 'Import cards', es: 'Importar tarjetas', de: 'Karten importieren', it: 'Importa carte', pt: 'Importar cartões' },
    'Paquet de destination': { en: 'Destination deck', es: 'Mazo de destino', de: 'Zielstapel', it: 'Mazzo di destinazione', pt: 'Baralho de destino' },
    'Nombre de cartes': { en: 'Number of cards', es: 'Número de tarjetas', de: 'Anzahl der Karten', it: 'Numero di carte', pt: 'Número de cartões' },
    'Ma série': { en: 'My streak', es: 'Mi racha', de: 'Meine Serie', it: 'La mia serie', pt: 'A minha sequência' },
    'Meilleure série': { en: 'Best streak', es: 'Mejor racha', de: 'Beste Serie', it: 'Serie migliore', pt: 'Melhor sequência' },
    'Jours actifs': { en: 'Active days', es: 'Días activos', de: 'Aktive Tage', it: 'Giorni attivi', pt: 'Dias ativos' },
    'Objectif du jour': { en: 'Daily goal', es: 'Objetivo diario', de: 'Tagesziel', it: 'Obiettivo giornaliero', pt: 'Objetivo diário' },
    'Mois précédent': { en: 'Previous month', es: 'Mes anterior', de: 'Vorheriger Monat', it: 'Mese precedente', pt: 'Mês anterior' },
    'Mois suivant': { en: 'Next month', es: 'Mes siguiente', de: 'Nächster Monat', it: 'Mese successivo', pt: 'Mês seguinte' },
    'Flamme allumée aujourd’hui': { en: 'Streak lit today', es: 'Racha encendida hoy', de: 'Serie heute aktiv', it: 'Fiamma accesa oggi', pt: 'Chama acesa hoje' },
    'Pseudo': { en: 'Display name', es: 'Nombre', de: 'Anzeigename', it: 'Nome visualizzato', pt: 'Nome' },
    'Avatar': { en: 'Avatar', es: 'Avatar', de: 'Avatar', it: 'Avatar', pt: 'Avatar' },
    'Couleur': { en: 'Color', es: 'Color', de: 'Farbe', it: 'Colore', pt: 'Cor' },
    'À propos de moi': { en: 'About me', es: 'Sobre mí', de: 'Über mich', it: 'Su di me', pt: 'Sobre mim' },
    'Objectif quotidien': { en: 'Daily goal', es: 'Objetivo diario', de: 'Tagesziel', it: 'Obiettivo giornaliero', pt: 'Objetivo diário' },
    'Supprimer définitivement mon compte et toutes mes données': { en: 'Permanently delete my account and all data', es: 'Eliminar definitivamente mi cuenta y datos', de: 'Konto und alle Daten dauerhaft löschen', it: 'Elimina definitivamente account e dati', pt: 'Eliminar definitivamente a minha conta e dados' },
    'Nouveau dossier': { en: 'New folder', es: 'Nueva carpeta', de: 'Neuer Ordner', it: 'Nuova cartella', pt: 'Nova pasta' },
    'Renommer le dossier': { en: 'Rename folder', es: 'Renombrar carpeta', de: 'Ordner umbenennen', it: 'Rinomina cartella', pt: 'Renomear pasta' },
    'Rejoindre un paquet partagé': { en: 'Join a shared deck', es: 'Unirse a un mazo compartido', de: 'Geteiltem Stapel beitreten', it: 'Unisciti a un mazzo condiviso', pt: 'Aderir a um baralho partilhado' },
    'Rejoindre': { en: 'Join', es: 'Unirse', de: 'Beitreten', it: 'Unisciti', pt: 'Aderir' },
    'Activer le partage': { en: 'Enable sharing', es: 'Activar compartir', de: 'Teilen aktivieren', it: 'Attiva condivisione', pt: 'Ativar partilha' },
    'Lien d’invitation': { en: 'Invite link', es: 'Enlace de invitación', de: 'Einladungslink', it: 'Link di invito', pt: 'Link de convite' },
    'NojiFlow pour ordinateur': { en: 'NojiFlow for Desktop', es: 'NojiFlow para ordenador', de: 'NojiFlow für Desktop', it: 'NojiFlow per computer', pt: 'NojiFlow para computador' },
    'Votre PC': { en: 'Your PC', es: 'Tu PC', de: 'Dein PC', it: 'Il tuo PC', pt: 'O seu PC' },
    'Politique de confidentialité & RGPD': { en: 'Privacy Policy & GDPR', es: 'Política de privacidad y RGPD', de: 'Datenschutz & DSGVO', it: 'Informativa Privacy e GDPR', pt: 'Política de Privacidade e RGPD' },
    'Politique de confidentialité': { en: 'Privacy Policy', es: 'Política de privacidad', de: 'Datenschutz', it: 'Privacy', pt: 'Privacidade' },
    'Sujet': { en: 'Subject', es: 'Asunto', de: 'Betreff', it: 'Oggetto', pt: 'Assunto' },
    'Message': { en: 'Message', es: 'Mensaje', de: 'Nachricht', it: 'Messaggio', pt: 'Mensagem' },
    'Afficher la réponse': { en: 'Show answer', es: 'Mostrar respuesta', de: 'Antwort anzeigen', it: 'Mostra risposta', pt: 'Mostrar resposta' },
    'Masquer la réponse': { en: 'Hide answer', es: 'Ocultar respuesta', de: 'Antwort ausblenden', it: 'Nascondi risposta', pt: 'Ocultar resposta' },
    'Éditer cette carte': { en: 'Edit this card', es: 'Editar esta tarjeta', de: 'Diese Karte bearbeiten', it: 'Modifica questa carta', pt: 'Editar este cartão' },
    'Quitter la révision': { en: 'Exit study', es: 'Salir del repaso', de: 'Lernen beenden', it: 'Esci dal ripasso', pt: 'Sair da revisão' },
    'Éditer la carte': { en: 'Edit card', es: 'Editar tarjeta', de: 'Karte bearbeiten', it: 'Modifica carta', pt: 'Editar cartão' },
    'Marquer prioritaire': { en: 'Mark priority', es: 'Marcar prioritaria', de: 'Priorisieren', it: 'Segna prioritaria', pt: 'Marcar prioritário' },
    'Geler la carte': { en: 'Freeze card', es: 'Pausar tarjeta', de: 'Karte pausieren', it: 'Congela carta', pt: 'Congelar cartão' },
    'Dégeler la carte': { en: 'Unfreeze card', es: 'Reanudar tarjeta', de: 'Karte aktivieren', it: 'Scongela carta', pt: 'Descongelar cartão' },
    'Voir / gérer les cartes': { en: 'View / manage cards', es: 'Ver / gestionar tarjetas', de: 'Karten ansehen / verwalten', it: 'Vedi / gestisci carte', pt: 'Ver / gerir cartões' },
    'Notifications de révision désactivées.': { en: 'Study notifications disabled.', es: 'Notificaciones desactivadas.', de: 'Lernerinnerungen deaktiviert.', it: 'Notifiche di studio disattivate.', pt: 'Notificações de revisão desativadas.' },
    'Notifications activées dès que des cartes sont à réviser.': { en: 'Notifications enabled whenever cards are due.', es: 'Notificaciones activadas cuando haya tarjetas pendientes.', de: 'Mitteilungen aktiv, sobald Karten fällig sind.', it: 'Notifiche attive appena ci sono carte da ripassare.', pt: 'Notificações ativadas assim que houver cartões.' },
    'Notification test envoyée.': { en: 'Test notification sent.', es: 'Notificación de prueba enviada.', de: 'Test-Mitteilung gesendet.', it: 'Notifica di prova inviata.', pt: 'Notificação de teste enviada.' },
    'Notification test envoyée dans 2 secondes.': { en: 'Test notification scheduled in 2 seconds.', es: 'Notificación de prueba en 2 segundos.', de: 'Test-Mitteilung in 2 Sekunden.', it: 'Notifica di prova in arrivo tra 2 secondi.', pt: 'Notificação de teste enviada em 2 segundos.' },
    'Raccourcis souris activés.': { en: 'Mouse shortcuts enabled.', es: 'Atajos de ratón activados.', de: 'Mauskürzel aktiviert.', it: 'Scorciatoie mouse attivate.', pt: 'Atalhos de rato ativados.' },
    'Raccourcis souris désactivés.': { en: 'Mouse shortcuts disabled.', es: 'Atajos de ratón desactivados.', de: 'Mauskürzel deaktiviert.', it: 'Scorciatoie mouse disattivate.', pt: 'Atalhos de rato desativados.' },
    'Profil mis à jour.': { en: 'Profile updated.', es: 'Perfil actualizado.', de: 'Profil aktualisiert.', it: 'Profilo aggiornato.', pt: 'Perfil atualizado.' },
    'Carte mise à jour.': { en: 'Card updated.', es: 'Tarjeta actualizada.', de: 'Karte aktualisiert.', it: 'Carta aggiornata.', pt: 'Cartão atualizado.' },
    'Carte supprimée.': { en: 'Card deleted.', es: 'Tarjeta eliminada.', de: 'Karte gelöscht.', it: 'Carta eliminata.', pt: 'Cartão eliminado.' },
    'Connecté avec Google !': { en: 'Signed in with Google!', es: '¡Sesión iniciada con Google!', de: 'Mit Google angemeldet!', it: 'Accesso effettuato con Google!', pt: 'Sessão iniciada com o Google!' },
    'Vous êtes maintenant déconnecté (Mode local).': { en: 'Signed out (Local mode).', es: 'Sesión cerrada (Modo local).', de: 'Abgemeldet (Lokaler Modus).', it: 'Disconnesso (Modalità locale).', pt: 'Sessão terminada (Modo local).' },
    'Mode sourdine de l’appareil actif : les sons restent coupés.': { en: 'Device silent mode is on: sounds stay muted.', es: 'Modo silencio activo: los sonidos siguen silenciados.', de: 'Gerät ist stummgeschaltet: Sounds bleiben aus.', it: 'Modalità silenziosa attiva: i suoni restano disattivati.', pt: 'Modo silêncio ativo: os sons continuam desligados.' },
  };

  // Motifs dynamiques (avec compteurs / noms de paquets préservés)
  const PATTERNS = [
    [
      /^(\d+)\s+cartes?\s+à\s+réviser\s+·\s+environ\s+(\d+)\s+minutes?$/,
      {
        en: (_, n, m) => `${n} card${+n > 1 ? 's' : ''} to review · about ${m} min`,
        es: (_, n, m) => `${n} tarjeta${+n > 1 ? 's' : ''} por repasar · unos ${m} min`,
        de: (_, n, m) => `${n} Karte${+n > 1 ? 'n' : ''} fällig · ca. ${m} Min.`,
        it: (_, n, m) => `${n} cart${+n > 1 ? 'e' : 'a'} da ripassare · circa ${m} min`,
        pt: (_, n, m) => `${n} cart${+n > 1 ? 'ões' : 'ão'} para rever · cerca de ${m} min`,
      },
    ],
    [
      /^(\d+)\s+cartes?\s+à\s+réviser\s+\(environ\s+(\d+)\s+min\)\.$/,
      {
        en: (_, n, m) => `${n} card${+n > 1 ? 's' : ''} due for review (~${m} min).`,
        es: (_, n, m) => `${n} tarjeta${+n > 1 ? 's' : ''} por repasar (~${m} min).`,
        de: (_, n, m) => `${n} Karte${+n > 1 ? 'n' : ''} zum Lernen (~${m} Min.).`,
        it: (_, n, m) => `${n} cart${+n > 1 ? 'e' : 'a'} da ripassare (~${m} min).`,
        pt: (_, n, m) => `${n} cart${+n > 1 ? 'ões' : 'ão'} para rever (~${m} min).`,
      },
    ],
    [
      /^Révision\s*:\s*«\s*(.+)\s*»$/,
      {
        en: (_, name) => `Study: “${name}”`,
        es: (_, name) => `Repaso: «${name}»`,
        de: (_, name) => `Lernen: „${name}“`,
        it: (_, name) => `Ripasso: «${name}»`,
        pt: (_, name) => `Revisão: «${name}»`,
      },
    ],
    [
      /^(\d+)\s+à\s+réviser$/,
      {
        en: (_, n) => `${n} due`,
        es: (_, n) => `${n} por repasar`,
        de: (_, n) => `${n} fällig`,
        it: (_, n) => `${n} da ripassare`,
        pt: (_, n) => `${n} por rever`,
      },
    ],
    [
      /^Réviser\s+(\d+)\s+cartes?$/,
      {
        en: (_, n) => `Study ${n} card${+n > 1 ? 's' : ''}`,
        es: (_, n) => `Repasar ${n} tarjeta${+n > 1 ? 's' : ''}`,
        de: (_, n) => `${n} Karte${+n > 1 ? 'n' : ''} lernen`,
        it: (_, n) => `Ripassa ${n} cart${+n > 1 ? 'e' : 'a'}`,
        pt: (_, n) => `Rever ${n} cart${+n > 1 ? 'ões' : 'ão'}`,
      },
    ],
    [
      /^Réviser\s*\((\d+)\)$/,
      {
        en: (_, n) => `Study (${n})`,
        es: (_, n) => `Repasar (${n})`,
        de: (_, n) => `Lernen (${n})`,
        it: (_, n) => `Ripassa (${n})`,
        pt: (_, n) => `Rever (${n})`,
      },
    ],
    [
      /^(\d+)\s+%\s+du\s+paquet\s+à\s+jour$/,
      {
        en: (_, n) => `${n}% of deck up to date`,
        es: (_, n) => `${n} % del mazo al día`,
        de: (_, n) => `${n} % des Stapels aktuell`,
        it: (_, n) => `${n} % del mazzo aggiornato`,
        pt: (_, n) => `${n} % do baralho em dia`,
      },
    ],
    [
      /^(\d+)\s+cartes?$/,
      {
        en: (_, n) => `${n} card${+n > 1 ? 's' : ''}`,
        es: (_, n) => `${n} tarjeta${+n > 1 ? 's' : ''}`,
        de: (_, n) => `${n} Karte${+n > 1 ? 'n' : ''}`,
        it: (_, n) => `${n} cart${+n > 1 ? 'e' : 'a'}`,
        pt: (_, n) => `${n} cart${+n > 1 ? 'ões' : 'ão'}`,
      },
    ],
    [
      /^(\d+)\s+paquets?$/,
      {
        en: (_, n) => `${n} deck${+n > 1 ? 's' : ''}`,
        es: (_, n) => `${n} mazo${+n > 1 ? 's' : ''}`,
        de: (_, n) => `${n} Stapel`,
        it: (_, n) => `${n} mazz${+n > 1 ? 'i' : 'o'}`,
        pt: (_, n) => `${n} baralho${+n > 1 ? 's' : ''}`,
      },
    ],
    [
      /^(\d+)\s+jours?$/,
      {
        en: (_, n) => `${n} day${+n > 1 ? 's' : ''}`,
        es: (_, n) => `${n} día${+n > 1 ? 's' : ''}`,
        de: (_, n) => `${n} Tag${+n > 1 ? 'e' : ''}`,
        it: (_, n) => `${n} giorn${+n > 1 ? 'i' : 'o'}`,
        pt: (_, n) => `${n} dia${+n > 1 ? 's' : ''}`,
      },
    ],
    [
      /^(\d+)\s+restantes?$/,
      {
        en: (_, n) => `${n} left`,
        es: (_, n) => `${n} restantes`,
        de: (_, n) => `${n} übrig`,
        it: (_, n) => `${n} rimanenti`,
        pt: (_, n) => `${n} restantes`,
      },
    ],
    [
      /^sur\s+(\d+)\s+cartes$/,
      {
        en: (_, n) => `of ${n} cards`,
        es: (_, n) => `de ${n} tarjetas`,
        de: (_, n) => `von ${n} Karten`,
        it: (_, n) => `su ${n} carte`,
        pt: (_, n) => `de ${n} cartões`,
      },
    ],
    [
      /^(\d+)\s+pour\s+aujourd’hui$/,
      {
        en: (_, n) => `${n} due today`,
        es: (_, n) => `${n} para hoy`,
        de: (_, n) => `${n} für heute`,
        it: (_, n) => `${n} per oggi`,
        pt: (_, n) => `${n} para hoje`,
      },
    ],
    [
      /^Toutes\s*\((\d+)\)$/,
      { en: (_, n) => `All (${n})`, es: (_, n) => `Todas (${n})`, de: (_, n) => `Alle (${n})`, it: (_, n) => `Tutte (${n})`, pt: (_, n) => `Todos (${n})` },
    ],
    [
      /^À étudier\s*\((\d+)\)$/,
      { en: (_, n) => `New (${n})`, es: (_, n) => `Nuevas (${n})`, de: (_, n) => `Neu (${n})`, it: (_, n) => `Nuove (${n})`, pt: (_, n) => `Novos (${n})` },
    ],
    [
      /^En cours\s*\((\d+)\)$/,
      { en: (_, n) => `Learning (${n})`, es: (_, n) => `En curso (${n})`, de: (_, n) => `In Arbeit (${n})`, it: (_, n) => `In corso (${n})`, pt: (_, n) => `A aprender (${n})` },
    ],
    [
      /^Maîtrisées\s*\((\d+)\)$/,
      { en: (_, n) => `Mastered (${n})`, es: (_, n) => `Dominadas (${n})`, de: (_, n) => `Gemeistert (${n})`, it: (_, n) => `Padroneggiate (${n})`, pt: (_, n) => `Dominados (${n})` },
    ],
    [
      /^À réviser\s*\((\d+)\)$/,
      { en: (_, n) => `Due (${n})`, es: (_, n) => `Por repasar (${n})`, de: (_, n) => `Fällig (${n})`, it: (_, n) => `Da ripassare (${n})`, pt: (_, n) => `Por rever (${n})` },
    ],
    [
      /^Prioritaires\s*\((\d+)\)$/,
      { en: (_, n) => `Priority (${n})`, es: (_, n) => `Prioritarias (${n})`, de: (_, n) => `Priorität (${n})`, it: (_, n) => `Prioritarie (${n})`, pt: (_, n) => `Prioritários (${n})` },
    ],
    [
      /^Gelées\s*\((\d+)\)$/,
      { en: (_, n) => `Frozen (${n})`, es: (_, n) => `Pausadas (${n})`, de: (_, n) => `Pausiert (${n})`, it: (_, n) => `Congelate (${n})`, pt: (_, n) => `Congelados (${n})` },
    ],
    [
      /^(\d+)×\s*\/\s*jour$/,
      { en: (_, n) => `${n}× / day`, es: (_, n) => `${n}× / día`, de: (_, n) => `${n}× / Tag`, it: (_, n) => `${n}× / giorno`, pt: (_, n) => `${n}× / dia` },
    ],
    [
      /^(\d+)\s+fois\s*\/\s*jour$/,
      { en: (_, n) => `${n} times / day`, es: (_, n) => `${n} veces / día`, de: (_, n) => `${n}× pro Tag`, it: (_, n) => `${n} volte / giorno`, pt: (_, n) => `${n} vezes / dia` },
    ],
    [
      /^(\d+)×\/j\s*·\s*(\d+)h–(\d+)h$/,
      { en: (_, n, a, b) => `${n}×/day · ${a}:00–${b}:00`, es: (_, n, a, b) => `${n}×/día · ${a}h–${b}h`, de: (_, n, a, b) => `${n}×/Tag · ${a}–${b} Uhr`, it: (_, n, a, b) => `${n}×/g · ${a}–${b}`, pt: (_, n, a, b) => `${n}×/dia · ${a}h–${b}h` },
    ],
    [
      /^Créneaux prévus\s*:\s*(.+)$/,
      { en: (_, s) => `Scheduled slots: ${s}`, es: (_, s) => `Horarios previstos: ${s}`, de: (_, s) => `Geplante Zeiten: ${s}`, it: (_, s) => `Orari previsti: ${s}`, pt: (_, s) => `Horários previstos: ${s}` },
    ],
    [
      /^2 à 4 fois par jour entre (\d+)h et (\d+)h sur un paquet à réviser\.$/,
      {
        en: (_, a, b) => `2 to 4 times daily between ${a}:00 and ${b}:00 for a deck due.`,
        es: (_, a, b) => `De 2 a 4 veces al día entre las ${a}h y ${b}h para un mazo pendiente.`,
        de: (_, a, b) => `2 bis 4 Mal täglich zwischen ${a} und ${b} Uhr für einen fälligen Stapel.`,
        it: (_, a, b) => `Da 2 a 4 volte al giorno tra le ${a} e le ${b} per un mazzo da ripassare.`,
        pt: (_, a, b) => `2 a 4 vezes por dia entre as ${a}h e ${b}h para um baralho pendente.`,
      },
    ],
    [
      /^Respecter la plage horaire \((\d+)h–(\d+)h\)$/,
      {
        en: (_, a, b) => `Respect active hours (${a}:00–${b}:00)`,
        es: (_, a, b) => `Respetar horario (${a}h–${b}h)`,
        de: (_, a, b) => `Zeitfenster einhalten (${a}–${b} Uhr)`,
        it: (_, a, b) => `Rispetta fascia oraria (${a}–${b})`,
        pt: (_, a, b) => `Respeitar horário (${a}h–${b}h)`,
      },
    ],
    [
      /^Encore (\d+) cartes? pour allumer votre flamme$/,
      {
        en: (_, n) => `${n} more card${+n > 1 ? 's' : ''} to light your streak`,
        es: (_, n) => `${n} tarjeta${+n > 1 ? 's' : ''} más para encender tu racha`,
        de: (_, n) => `Noch ${n} Karte${+n > 1 ? 'n' : ''} für deine Tages-Serie`,
        it: (_, n) => `Ancora ${n} cart${+n > 1 ? 'e' : 'a'} per accendere la fiamma`,
        pt: (_, n) => `Mais ${n} cart${+n > 1 ? 'ões' : 'ão'} para acender a chama`,
      },
    ],
    [
      /^Partager « (.+) »$/,
      { en: (_, n) => `Share “${n}”`, es: (_, n) => `Compartir «${n}»`, de: (_, n) => `„${n}“ teilen`, it: (_, n) => `Condividi «${n}»`, pt: (_, n) => `Partilhar «${n}»` },
    ],
    [
      /^Supprimer « (.+) » \?$/,
      { en: (_, n) => `Delete “${n}”?`, es: (_, n) => `¿Eliminar «${n}»?`, de: (_, n) => `„${n}“ löschen?`, it: (_, n) => `Eliminare «${n}»?`, pt: (_, n) => `Eliminar «${n}»?` },
    ],
    [
      /^Installer NojiFlow sur (.+)$/,
      { en: (_, os) => `Install NojiFlow on ${os}`, es: (_, os) => `Instalar NojiFlow en ${os}`, de: (_, os) => `NojiFlow auf ${os} installieren`, it: (_, os) => `Installa NojiFlow su ${os}`, pt: (_, os) => `Instalar NojiFlow no ${os}` },
    ],
    [
      /^(\d+)\s+cartes?\s+par\s+jour$/,
      { en: (_, n) => `${n} card${+n > 1 ? 's' : ''} per day`, es: (_, n) => `${n} tarjeta${+n > 1 ? 's' : ''} al día`, de: (_, n) => `${n} Karte${+n > 1 ? 'n' : ''} pro Tag`, it: (_, n) => `${n} cart${+n > 1 ? 'e' : 'a'} al giorno`, pt: (_, n) => `${n} cart${+n > 1 ? 'ões' : 'ão'} por dia` },
    ],
    [
      /^(\d+)\s+cartes?\s+revues?$/,
      { en: (_, n) => `card${+n > 1 ? 's' : ''} reviewed`, es: (_, n) => `tarjeta${+n > 1 ? 's' : ''} repasada${+n > 1 ? 's' : ''}`, de: (_, n) => `Karte${+n > 1 ? 'n' : ''} gelernt`, it: (_, n) => `cart${+n > 1 ? 'e' : 'a'} ripassat${+n > 1 ? 'e' : 'a'}`, pt: (_, n) => `cart${+n > 1 ? 'ões' : 'ão'} revisto${+n > 1 ? 's' : ''}` },
    ],
    [
      /^cartes?\s+revues?$/,
      { en: () => 'cards reviewed', es: () => 'tarjetas repasadas', de: () => 'Karten gelernt', it: () => 'carte ripassate', pt: () => 'cartões revistos' },
    ],
    [
      /^dans\s+(\d+)\s*j$/,
      { en: (_, n) => `in ${n}d`, es: (_, n) => `en ${n} d`, de: (_, n) => `in ${n} T.`, it: (_, n) => `tra ${n} g`, pt: (_, n) => `em ${n} d` },
    ],
    [
      /^dans\s+(\d+)\s*min$/,
      { en: (_, n) => `in ${n} min`, es: (_, n) => `en ${n} min`, de: (_, n) => `in ${n} Min.`, it: (_, n) => `tra ${n} min`, pt: (_, n) => `em ${n} min` },
    ],
    [
      /^(\d+)\s*j$/,
      { en: (_, n) => `${n}d`, es: (_, n) => `${n} d`, de: (_, n) => `${n} T.`, it: (_, n) => `${n} g`, pt: (_, n) => `${n} d` },
    ],
    [
      /^(\d+)\s+mois$/,
      { en: (_, n) => `${n} mo`, es: (_, n) => `${n} mes${+n > 1 ? 'es' : ''}`, de: (_, n) => `${n} Mon.`, it: (_, n) => `${n} mes${+n > 1 ? 'i' : 'e'}`, pt: (_, n) => `${n} m` },
    ],
  ];

  function translateText(raw, lang = activeLang) {
    if (!raw || lang === 'fr') return raw;
    const trimmed = raw.trim();
    if (!trimmed) return raw;
    const lead = raw.slice(0, raw.indexOf(trimmed));
    const trail = raw.slice(raw.indexOf(trimmed) + trimmed.length);

    const exact = DICT[trimmed];
    if (exact && exact[lang]) return lead + exact[lang] + trail;

    for (let i = 0; i < PATTERNS.length; i++) {
      const [re, map] = PATTERNS[i];
      const m = trimmed.match(re);
      if (m && map[lang]) return lead + map[lang](...m) + trail;
    }
    return raw;
  }

  const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'CODE', 'PRE', 'TEXTAREA', 'NOSCRIPT', 'SVG']);

  function isSkippedNode(el) {
    if (!el || el.nodeType !== 1) return false;
    if (SKIP_TAGS.has(el.tagName)) return true;
    if (el.hasAttribute('data-no-i18n')) return true;
    if (el.classList && (el.classList.contains('nf-q') || el.classList.contains('nf-a'))) return true;
    return false;
  }

  function translateRoot(root = document.body) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (node.nodeType === 1) {
          return isSkippedNode(node) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });

    let cur;
    while ((cur = walker.nextNode())) {
      if (cur.nodeType === 3) {
        const val = cur.nodeValue;
        if (!val || !val.trim()) continue;
        if (cur._nfOrig === undefined) cur._nfOrig = val;
        const translated = translateText(cur._nfOrig, activeLang);
        if (cur.nodeValue !== translated) cur.nodeValue = translated;
      } else if (cur.nodeType === 1) {
        ['placeholder', 'title', 'aria-label'].forEach((attr) => {
          if (!cur.hasAttribute(attr)) return;
          const origKey = `_nfAttr_${attr}`;
          if (cur[origKey] === undefined) cur[origKey] = cur.getAttribute(attr);
          const next = translateText(cur[origKey], activeLang);
          if (cur.getAttribute(attr) !== next) cur.setAttribute(attr, next);
        });
      }
    }
  }

  let observer = null;
  let queued = false;
  let pendingRoots = new Set();

  function scheduleTranslate(el) {
    if (!el) return;
    pendingRoots.add(el);
    if (queued) return;
    queued = true;
    queueMicrotask(() => {
      queued = false;
      const list = [...pendingRoots];
      pendingRoots.clear();
      if (observer) observer.disconnect();
      try {
        list.forEach((node) => {
          if (node && node.isConnected) translateRoot(node);
        });
      } finally {
        startObserver();
      }
    });
  }

  function startObserver() {
    if (!document.body || typeof MutationObserver === 'undefined') return;
    if (!observer) {
      observer = new MutationObserver((mutations) => {
        if (activeLang === 'fr') return;
        for (const m of mutations) {
          if (m.type === 'childList' && m.addedNodes.length) {
            m.addedNodes.forEach((n) => {
              if (n.nodeType === 1 && !isSkippedNode(n)) scheduleTranslate(n);
              else if (n.nodeType === 3 && n.parentElement && !isSkippedNode(n.parentElement)) scheduleTranslate(n.parentElement);
            });
          }
        }
      });
    }
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function applyDocumentMeta() {
    const meta = LANG_META[activeLang] || LANG_META.fr;
    document.documentElement.lang = activeLang;
    if (document.title !== meta.title) document.title = meta.title;
  }

  function setPreference(nextPref) {
    pref = nextPref === 'auto' || SUPPORTED.includes(nextPref) ? nextPref : 'auto';
    try { localStorage.setItem(STORAGE_KEY, pref); } catch (e) {}
    activeLang = pref === 'auto' ? detectDeviceLang() : pref;
    applyDocumentMeta();
    if (observer) observer.disconnect();
    try {
      translateRoot(document.body);
    } finally {
      startObserver();
    }
    window.dispatchEvent(new CustomEvent('nf-lang-change', { detail: { pref, lang: activeLang } }));
  }

  function init() {
    applyDocumentMeta();
    if (activeLang !== 'fr') translateRoot(document.body);
    startObserver();
  }

  applyDocumentMeta();

  window.nfI18n = {
    init,
    t: (str) => translateText(String(str ?? ''), activeLang),
    translateRoot,
    getPref: () => pref,
    getLang: () => activeLang,
    getDeviceLang: detectDeviceLang,
    getLocale: () => (LANG_META[activeLang] || LANG_META.fr).locale,
    getDaysShort: () => (LANG_META[activeLang] || LANG_META.fr).days,
    getLanguages: () => SUPPORTED.map((id) => ({ id, ...LANG_META[id] })),
    getLangMeta: (id = activeLang) => LANG_META[id] || LANG_META.fr,
    setPreference,
  };
})();
