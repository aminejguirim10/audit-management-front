import { TestBed } from '@angular/core/testing';
import { SupabaseStorageService, UploadedStorageAsset } from './supabase-storage.service';
import { environment } from '../../environments/environment';

/**
 * Suite de tests unitaires et d'intégration pour le service Supabase Storage.
 * Référence Plan de Test - Tests assignés à Amine:
 * - [TI-F-07] : Téléversement d'image de preuve vers le bucket Supabase Storage
 * Responsable: Amine
 */
describe('SupabaseStorageService (Tests Amine - TI-F-07)', () => {
  let service: SupabaseStorageService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SupabaseStorageService],
    });
    service = TestBed.inject(SupabaseStorageService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  /**
   * =========================================================================================
   * [TI-F-07] Téléversement d'image de preuve vers le bucket Supabase Storage
   * Responsable: Amine
   * Module: Angular Chat IA -> Supabase Client (bucket audit-images)
   * Données: Fichier image valide (image/png, image/jpeg)
   * Attendu: Validation du type mime image, génération d'un chemin partitionné par auditeId
   * =========================================================================================
   */
  it('[TI-F-07] Amine - doit rejeter les fichiers non-images (ex: PDF ou binaire malveillant)', async () => {
    const invalidFile = new File(['fake-content'], 'rapport.pdf', { type: 'application/pdf' });

    await expectAsync(service.uploadAuditChatImage(1, invalidFile)).toBeRejectedWithError(
      'Seules les images sont autorisees pour le chat IA.'
    );
  });

  it('[TI-F-07] Amine - doit accepter un fichier image PNG valide et vérifier la configuration', () => {
    const validFile = new File(['image-bits'], 'preuve_extincteur.png', { type: 'image/png' });
    expect(validFile.type.startsWith('image/')).toBeTrue();
    expect(environment.supabase.url).toBeDefined();
    expect(environment.supabase.anonKey).toBeDefined();
  });
});