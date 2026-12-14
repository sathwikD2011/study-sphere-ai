import { jsPDF } from 'jspdf';
import type { CertificateRecord } from '../types/studySphere';

export function downloadCertificatePdf(cert: CertificateRecord): void {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();

  // Outer Navy/Indigo Frame
  doc.setFillColor(248, 250, 252);
  doc.rect(0, 0, width, height, 'F');

  doc.setDrawColor(79, 70, 229);
  doc.setLineWidth(3.2);
  doc.rect(10, 10, width - 20, height - 20);

  doc.setDrawColor(245, 158, 11);
  doc.setLineWidth(1.1);
  doc.rect(14, 14, width - 28, height - 28);

  // Header Crest
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(79, 70, 229);
  doc.text('STUDY SPHERE · ACADEMIC EXCELLENCE ACADEMY', width / 2, 32, { align: 'center' });

  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text('MOTTO: "AIM FULL, GET FULL" — UNDERSTAND, DON’T MEMORISE', width / 2, 39, { align: 'center' });

  // Main Certificate Heading
  doc.setFont('times', 'bold');
  doc.setFontSize(34);
  doc.setTextColor(15, 23, 42);
  doc.text('CERTIFICATE OF ACHIEVEMENT', width / 2, 58, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(13);
  doc.setTextColor(71, 85, 105);
  doc.text('This is proudly presented to', width / 2, 74, { align: 'center' });

  // Student Name
  doc.setFont('times', 'bolditalic');
  doc.setFontSize(30);
  doc.setTextColor(67, 56, 202);
  doc.text(cert.studentName, width / 2, 92, { align: 'center' });

  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.5);
  doc.line(70, 97, width - 70, 97);

  // Board & Class line
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(71, 85, 105);
  doc.text(`${cert.board} · Class ${cert.classLevel}`, width / 2, 105, { align: 'center' });

  // Achievement Description
  doc.setFontSize(13);
  doc.setTextColor(51, 65, 85);
  doc.text('in recognition of earning the verified academic distinction:', width / 2, 119, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(15, 23, 42);
  doc.text(cert.achievementTitle, width / 2, 133, { align: 'center' });

  if (cert.scoreDetail) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.setTextColor(5, 150, 105);
    doc.text(cert.scoreDetail, width / 2, 143, { align: 'center' });
  }

  // Verification Footer Box
  const issueDateStr = new Date(cert.issuedAtMs).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(24, 158, width - 48, 28, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);
  doc.text(`Issued Date: ${issueDateStr}`, 34, 169);
  doc.text(`Certificate ID: ${cert.certificateCode}`, width / 2, 169, { align: 'center' });
  doc.text('100% Free Student Merit Credential', width - 34, 169, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Verification Signature: ${cert.verificationHash} · Verify authenticity in Study Sphere Certificate Centre`,
    width / 2,
    179,
    { align: 'center' }
  );

  doc.save(`${cert.certificateCode}_${cert.studentName.replace(/\s+/g, '_')}.pdf`);
}
