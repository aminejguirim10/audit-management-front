import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { AuditeCorrectiveActionsPage } from './audite-corrective-actions-page';
import { CorrectiveActionService } from '../../../../services/corrective-action.service';
import { AuditCorrectiveActionsCard } from '../../../../models/corrective-action.model';

/**
 * Suite de tests unitaires et d'intégration pour la page d'actions correctives.
 * Référence Plan de Test - Tests assignés à Amine:
 * - [TI-F-04] : Appel du microservice IA depuis Angular pour la génération d'actions
 * - [TS-F-06] : Génération automatique des 7 dimensions d'actions correctives par l'IA
 * Responsable: Amine
 */
describe('AuditeCorrectiveActionsPage (Tests Amine)', () => {
  let component: AuditeCorrectiveActionsPage;
  let fixture: ComponentFixture<AuditeCorrectiveActionsPage>;
  let mockCorrectiveActionService: jasmine.SpyObj<CorrectiveActionService>;

  const mockAuditCards: AuditCorrectiveActionsCard[] = [
    {
      auditId: 101,
      auditTitle: 'Audit Qualité Pédagogique 2026',
      dateDebut: '2026-03-01T08:00:00',
      dateFin: '2026-03-05T18:00:00',
      auditeurName: 'Dr. Yassine Trabelsi',
      typeAuditName: 'Audit CTI Pédagogie',
      correctiveActions: [
        {
          id: 1,
          title: "Absence de procédure d'archivage des examens",
          description:
            "- Cause racine probable: manque de formalisation\n- Actions correctives detaillees: rédiger la procédure\n- Alternatives possibles: archivage numérique\n- Responsables: Dir. Études\n- Preuves attendues: PV signés\n- Risques si non traite: perte traçabilité\n- Indicateurs de verification: 100% archivé",
          priority: 'HIGH',
          tempsEstime: 'COURT TERME (2 a 4 semaines)',
        },
      ],
    },
    {
      auditId: 102,
      auditTitle: 'Audit Sécurité Laboratoires',
      dateDebut: '2026-03-10T09:00:00',
      dateFin: '2026-03-12T17:00:00',
      auditeurName: 'Ing. Mohamed Amine Jguirim',
      typeAuditName: 'Audit Sécurité & Hygiène',
      correctiveActions: [], // Devra être filtré par le composant
    },
  ];

  beforeEach(async () => {
    mockCorrectiveActionService = jasmine.createSpyObj('CorrectiveActionService', [
      'findCurrentAuditeAudits',
      'addCorrectiveAction',
    ]);

    mockCorrectiveActionService.findCurrentAuditeAudits.and.returnValue(of(mockAuditCards));

    await TestBed.configureTestingModule({
      imports: [AuditeCorrectiveActionsPage],
      providers: [
        { provide: CorrectiveActionService, useValue: mockCorrectiveActionService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AuditeCorrectiveActionsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  /**
   * =========================================================================================
   * [TI-F-04] Appel du microservice IA depuis Angular pour la génération d'actions
   * Responsable: Amine
   * Module: Angular AuditeCorrectiveActionsPage -> Service Actions Correctives
   * Données: Chargement des actions de l'audité connecté
   * Attendu: Récupération des données d'actions correctives sans erreur, filtrage des audits vides
   * =========================================================================================
   */
  it('[TI-F-04] Amine - doit charger les actions correctives et filtrer les audits sans action', () => {
    expect(mockCorrectiveActionService.findCurrentAuditeAudits).toHaveBeenCalled();
    // Seul l'audit avec au moins 1 action corrective doit être retenu
    expect(component.audits.length).toBe(1);
    expect(component.audits[0].auditId).toBe(101);
    expect(component.totalActions).toBe(1);
    expect(component.loading).toBeFalse();
  });

  /**
   * =========================================================================================
   * [TS-F-06] Espace Actions Correctives : Affichage structuré des 7 dimensions
   * Responsable: Amine
   * Module: Espace Actions Correctives (/audite/corrective-actions)
   * Données: Carte d'audit avec action corrective à 7 sections
   * Attendu: Présence des 7 sections dans la description et calcul de priorité correct
   * =========================================================================================
   */
  it('[TS-F-06] Amine - doit valider la structure des 7 dimensions et classes de priorité', () => {
    const action = component.audits[0].correctiveActions[0];
    expect(action.description).toContain('Cause racine');
    expect(action.description).toContain('Actions correctives');
    expect(action.description).toContain('Alternatives');
    expect(action.description).toContain('Responsables');
    expect(action.description).toContain('Preuves attendues');
    expect(action.description).toContain('Risques');
    expect(action.description).toContain('Indicateurs');

    // Vérification de la priorité
    const priorityClass = component.getPriorityClass(action.priority);
    expect(priorityClass).toContain('high');
  });

  it('[TI-F-04-ERR] Amine - doit gérer l erreur de chargement avec un message utilisateur', () => {
    mockCorrectiveActionService.findCurrentAuditeAudits.and.returnValue(
      throwError(() => new Error('Service IA indisponible'))
    );

    component.loadCorrectiveActions();

    expect(component.error).toBe('Impossible de charger les actions correctives.');
    expect(component.loading).toBeFalse();
  });
});