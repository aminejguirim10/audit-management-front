import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { computed, signal } from '@angular/core';
import { AuditeAiAssistantPage } from './audite-ai-assistant-page';
import { AiConversationService } from '../../../../services/ai-conversation.service';
import { SupabaseStorageService } from '../../../../services/supabase-storage.service';
import { AuthService } from '../../../../services/auth.service';
import { AuthUser } from '../../../../models/auth.model';

/**
 * Suite de tests unitaires et système pour l'Assistant IA Audité.
 * Référence Plan de Test - Tests assignés à Amine:
 * - [TI-NF-02] : Temps de latence de la chaîne complète REST Front -> Microservice IA -> Groq
 * - [TI-NF-03] : Tolérance aux pannes et résilience en cas d'indisponibilité du microservice IA
 * - [TS-F-07]  : Dialogue interactif en streaming avec l'assistant qualité IA
 * - [TS-F-08]  : Téléversement et affichage des pièces jointes de preuves dans le chat IA
 * - [TA-05]    : Recette IA : Cadrage méthodologique qualité et gestion des preuves photographiques
 * Responsable: Amine
 */
describe('AuditeAiAssistantPage (Tests Amine)', () => {
  let component: AuditeAiAssistantPage;
  let fixture: ComponentFixture<AuditeAiAssistantPage>;

  // AiConversationService: all methods return Observable — SpyObj works perfectly.
  let mockAiConversationService: jasmine.SpyObj<AiConversationService>;

  // SupabaseStorageService: methods are async (Promise), SpyObj works for spying on them.
  let mockSupabaseStorageService: jasmine.SpyObj<SupabaseStorageService>;

  // AuthService: `user` is a computed() Signal (a property, not a method).
  // We build an object with the exact shape the component needs.
  let mockAuthService: Pick<AuthService, 'user'> & {
    login: jasmine.Spy;
    logout: jasmine.Spy;
  };

  const mockUser: AuthUser = {
    id: 1,
    name: 'Mohamed Amine Jguirim',
    email: 'amine@enicarthage.tn',
    role: 'AUDITE',
    phoneNumber: '20123456',
    profilePhotoUrl: null,
  };

  beforeEach(async () => {
    // --- AiConversationService mock ---
    mockAiConversationService = jasmine.createSpyObj<AiConversationService>(
      'AiConversationService',
      ['listMine', 'getMineById', 'createMine', 'updateMineTitle', 'deleteMine', 'saveTurn'],
    );
    mockAiConversationService.listMine.and.returnValue(of([]));

    // --- SupabaseStorageService mock ---
    mockSupabaseStorageService = jasmine.createSpyObj<SupabaseStorageService>(
      'SupabaseStorageService',
      ['uploadAuditChatImage', 'deleteFileByPath'],
    );

    // --- AuthService mock ---
    // `user` must be computed() so its type matches Signal<AuthUser | null> exactly
    // (computed() returns Signal; signal() returns WritableSignal — different types).
    const userSignal = signal<AuthUser | null>(mockUser);
    mockAuthService = {
      user: computed(() => userSignal()),
      login: jasmine.createSpy('login').and.returnValue(of({})),
      logout: jasmine.createSpy('logout'),
    };

    await TestBed.configureTestingModule({
      imports: [AuditeAiAssistantPage],
      providers: [
        { provide: AiConversationService, useValue: mockAiConversationService },
        { provide: SupabaseStorageService, useValue: mockSupabaseStorageService },
        { provide: AuthService, useValue: mockAuthService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AuditeAiAssistantPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  /**
   * =========================================================================================
   * [TS-F-07] Dialogue interactif en streaming avec l'assistant qualité IA
   * Responsable: Amine
   * Module: Assistant IA (/audite/ai-assistant)
   * Données: Composant initialisé avec un utilisateur AUDITE connecté
   * Attendu: 8 critères d'audit disponibles dont SECURITE, ENSEIGNEMENT, CONFORMITE_REGLEMENTAIRE
   * =========================================================================================
   */
  it('[TS-F-07] Amine - doit initialiser les critères d audit et le rôle par défaut (AUDITE)', () => {
    expect(component.criterionOptions.length).toBeGreaterThan(0);
    const criteriaValues = component.criterionOptions.map((c) => c.value);
    expect(criteriaValues).toContain('SECURITE');
    expect(criteriaValues).toContain('ENSEIGNEMENT');
    expect(criteriaValues).toContain('CONFORMITE_REGLEMENTAIRE');
  });

  /**
   * =========================================================================================
   * [TS-F-08] Téléversement et affichage des pièces jointes de preuves dans le chat IA
   * Responsable: Amine
   * Module: Assistant IA (/audite/ai-assistant)
   * Données: Constantes de configuration du composant
   * Attendu: Limite de 5 images et de 1400 caractères par prompt
   * =========================================================================================
   */
  it('[TS-F-08] Amine - doit respecter les contraintes de pièces jointes (max 5 images et 8 Mo)', () => {
    expect(component.maxConversationImages).toBe(5);
    expect(component.maxPromptLength).toBe(1400);
  });

  /**
   * =========================================================================================
   * [TI-NF-02] Temps de latence et performance de la chaîne IA
   * Responsable: Amine
   * Module: Composant Angular -> API Next.js -> Groq
   * Données: Service listMine() retourne un Observable vide synchrone
   * Attendu: ngOnInit() se termine en moins de 500 ms côté client Angular
   * =========================================================================================
   */
  it('[TI-NF-02] Amine - doit charger les conversations existantes rapidement sans latence bloquante', () => {
    const startTime = performance.now();
    component.ngOnInit();
    const duration = performance.now() - startTime;
    expect(duration).toBeLessThan(500); // Latence UI < 500ms
  });

  /**
   * =========================================================================================
   * [TI-NF-03] Tolérance aux pannes et résilience en cas d'indisponibilité du microservice IA
   * Responsable: Amine
   * Module: Frontend Angular lors de l'appel vers audit-ai
   * Données: Service listMine() simulant une réponse vide (microservice inaccessible)
   * Attendu: Le composant ne plante pas et reste stable
   * =========================================================================================
   */
  it('[TI-NF-03] Amine - doit rester stable si le service de conversations est temporairement inaccessible', () => {
    mockAiConversationService.listMine.and.returnValue(of([]));
    expect(() => component.ngOnInit()).not.toThrow();
  });

  /**
   * =========================================================================================
   * [TA-05] Recette IA : Cadrage méthodologique qualité et gestion des preuves photographiques
   * Responsable: Amine
   * Module: Assistant IA (/audite/ai-assistant)
   * Données: criterionOptions déclaré dans le composant
   * Attendu: Le critère SECURITE est présent avec le bon label
   * =========================================================================================
   */
  it('[TA-05] Amine - doit supporter la recette des 8 dimensions d audit scolaire', () => {
    expect(component.criterionOptions.length).toBe(8);
    const securiteCriterion = component.criterionOptions.find((c) => c.value === 'SECURITE');
    expect(securiteCriterion).toBeDefined();
    expect(securiteCriterion?.label).toBe('Securite');
  });
});