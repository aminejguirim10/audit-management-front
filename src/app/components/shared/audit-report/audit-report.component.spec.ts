// TU-F-13 : Pagination du rapport d'audit (6 questions par page). Responsable : Wiem
// Lancer : ng test --include='**/audit-report.component.spec.ts'

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { AuditReportComponent } from './audit-report.component';

describe('TU-F-13 - AuditReportComponent.questionPages', () => {
  let fixture: ComponentFixture<AuditReportComponent>;
  let component: any;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuditReportComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    fixture = TestBed.createComponent(AuditReportComponent);
    component = fixture.componentInstance;
  });

  it('14 questions -> 3 pages (6, 6, 2)', () => {
    component.audit = {
      questions: Array.from({ length: 14 }, (_, i) => ({
        id: i + 1,
        libelle: `Question ${i + 1}`,
        observation: '',
        note: 1,
      })),
    };

    const pages = component.questionPages;

    expect(pages.length).toBe(3);
    expect(pages[0].length).toBe(6);
    expect(pages[1].length).toBe(6);
    expect(pages[2].length).toBe(2);
  });
});
