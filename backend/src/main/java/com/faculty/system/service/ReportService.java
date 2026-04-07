package com.faculty.system.service;

import com.faculty.system.dto.FacultyDTO;
import com.faculty.system.entity.Faculty;
import com.faculty.system.repository.FacultyRepository;
import com.lowagie.text.Chunk;
import com.lowagie.text.Document;
import com.lowagie.text.Element;
import com.lowagie.text.FontFactory;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.lowagie.text.pdf.draw.LineSeparator;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class ReportService {

    @Autowired
    private FacultyRepository facultyRepository;

    public byte[] generatePdf() {
        List<Faculty> faculties = facultyRepository.findAll();
        Document document = new Document(PageSize.A4);
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        try {
            PdfWriter.getInstance(document, out);
            document.open();

            com.lowagie.text.Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 22, Color.BLACK);
            Paragraph title = new Paragraph("Faculty Performance Report", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            document.add(title);
            document.add(new Paragraph("Generated: " + LocalDateTime.now()));
            document.add(new Paragraph(" "));

            PdfPTable table = new PdfPTable(4);
            table.setWidthPercentage(100);
            
            String[] headers = {"Name", "Dept", "Designation", "Comp %"};
            for (String h : headers) {
                PdfPCell cell = new PdfPCell(new Phrase(h, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, Color.WHITE)));
                cell.setBackgroundColor(Color.DARK_GRAY);
                cell.setPadding(5);
                table.addCell(cell);
            }

            if (faculties != null) {
                for (Faculty f : faculties) {
                    table.addCell(f.getName());
                    table.addCell(f.getDepartment());
                    table.addCell(f.getDesignation());
                    table.addCell(f.getProfileCompletion() + "%");
                }
            }

            document.add(table);
            document.close();
            return out.toByteArray();
        } catch (Exception e) {
            e.printStackTrace();
            return new byte[0];
        }
    }

    public byte[] generateExcel() {
        try (Workbook workbook = new XSSFWorkbook()) {

            Sheet sheet = workbook.createSheet("Faculty Report");

            Row headerRow = sheet.createRow(0);
            String[] columns = {"Name", "Department", "Designation"};
            
            CellStyle headerCellStyle = workbook.createCellStyle();
            org.apache.poi.ss.usermodel.Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerCellStyle.setFont(headerFont);

            for (int i = 0; i < columns.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(columns[i]);
                cell.setCellStyle(headerCellStyle);
            }

            List<Faculty> faculties = facultyRepository.findAll();

            int rowNum = 1;

            if (faculties != null) {
                for (Faculty f : faculties) {
                    Row row = sheet.createRow(rowNum++);

                    row.createCell(0).setCellValue(f.getName() != null ? f.getName() : "");
                    row.createCell(1).setCellValue(f.getDepartment() != null ? f.getDepartment() : "");
                    row.createCell(2).setCellValue(f.getDesignation() != null ? f.getDesignation() : "");
                }
            }

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            workbook.write(out);

            return out.toByteArray();

        } catch (Exception e) {
            e.printStackTrace();
            return new byte[0];
        }
    }

    @SuppressWarnings("unchecked")
    public byte[] generateNaacReportPdf(Map<String, Object> data) {
        Document document = new Document(PageSize.A4);
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        try {
            PdfWriter.getInstance(document, out);
            document.open();

            // HEADER
            com.lowagie.text.Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 22, Color.BLACK);
            Paragraph title = new Paragraph("EXCELLENCE UNIVERSITY\nNAAC Audit Report", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            document.add(title);
            
            Object timestampObj = data.get("timestamp");
            String timestamp = timestampObj != null ? timestampObj.toString() : LocalDateTime.now().toString();
            Paragraph genDate = new Paragraph("Report Generation Date: " + timestamp, FontFactory.getFont(FontFactory.HELVETICA, 10));
            genDate.setAlignment(Element.ALIGN_CENTER);
            document.add(genDate);
            document.add(new Paragraph(" "));
            document.add(new Paragraph(new Chunk(new LineSeparator())));

            // SUMMARY SECTION
            com.lowagie.text.Font headFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14, Color.DARK_GRAY);
            document.add(new Paragraph("I. Institutional Summary Statistics", headFont));
            document.add(new Paragraph(" "));
            
            Map<String, Object> summary = (Map<String, Object>) data.get("summary");
            if (summary != null) {
                document.add(new Paragraph("Total Faculty Strength: " + (summary.get("totalFaculty") != null ? summary.get("totalFaculty") : "0")));
                document.add(new Paragraph("Profiles Fully Completed: " + (summary.get("completed") != null ? summary.get("completed") : "0")));
                document.add(new Paragraph("Profiles Pending Update: " + (summary.get("pending") != null ? summary.get("pending") : "0")));
                document.add(new Paragraph("Highest Engagement Dept: " + (summary.get("mostActiveDepartment") != null ? summary.get("mostActiveDepartment") : "N/A")));
            } else {
                document.add(new Paragraph("Summary data currently unavailable."));
            }
            document.add(new Paragraph(" "));

            // FACULTY ROSTER details
            com.lowagie.text.Font headFont2 = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14, Color.DARK_GRAY);
            document.add(new Paragraph("II. Faculty Compliance Roster", headFont2));
            document.add(new Paragraph(" "));
            
            PdfPTable table = new PdfPTable(4);
            table.setWidthPercentage(100);
            table.setSpacingBefore(10f);
            
            String[] headers = {"Faculty Name", "Department", "Designation", "Comp. %"};
            for (String header : headers) {
                PdfPCell cell = new PdfPCell(new Phrase(header, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11, Color.WHITE)));
                cell.setBackgroundColor(Color.GRAY);
                cell.setPadding(8f);
                cell.setHorizontalAlignment(Element.ALIGN_CENTER);
                table.addCell(cell);
            }

            Object profilesObj = data.get("facultyProfiles");
            if (profilesObj instanceof List<?>) {
                List<FacultyDTO> dtoList = (List<FacultyDTO>) profilesObj;
                for (FacultyDTO f : dtoList) {
                    table.addCell(createCell(f.getName()));
                    table.addCell(createCell(f.getDepartment()));
                    table.addCell(createCell(f.getDesignation()));
                    table.addCell(createCell((f.getProfileCompletion() != null ? f.getProfileCompletion() : 0) + "%"));
                }
            } else {
                PdfPCell emptyCell = new PdfPCell(new Phrase("No faculty records found", FontFactory.getFont(FontFactory.HELVETICA_OBLIQUE)));
                emptyCell.setColspan(4);
                emptyCell.setHorizontalAlignment(Element.ALIGN_CENTER);
                emptyCell.setPadding(10f);
                table.addCell(emptyCell);
            }
            document.add(table);

            document.add(new Paragraph(" "));
            document.add(new Paragraph("End of Audit Report", FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10)));

            document.close();
            return out.toByteArray();
        } catch (Exception e) {
            System.err.println("[ReportService] Error generating NAAC PDF: " + e.getMessage());
            e.printStackTrace();
            try {
                if (document.isOpen()) document.close();
            } catch (Exception ex) {
                // Ignore closing exceptions
            }
            return new byte[0];
        }
    }

    private PdfPCell createCell(String text) {
        PdfPCell cell = new PdfPCell(new Phrase(text != null ? text : "N/A", FontFactory.getFont(FontFactory.HELVETICA, 10)));
        cell.setPadding(6f);
        cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        return cell;
    }
}
