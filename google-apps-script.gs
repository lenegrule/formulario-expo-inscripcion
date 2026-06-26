const SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID';
const DRIVE_FOLDER_ID = 'YOUR_FOLDER_ID';
const SHEET_NAME = 'Inscripciones';

function doPost(e) {
  try {
    const nombres = e.parameter.nombres || '';
    const apellidos = e.parameter.apellidos || '';
    const documento = e.parameter.documento || '';
    const telefono = e.parameter.telefono || '';
    const email = e.parameter.email || '';
    const institucion = e.parameter.institucion || '';
    const categoria = e.parameter.categoria || '';
    
    const fileBlob = e.parameter.comprobante;
    let fileUrl = '';
    
    if (fileBlob) {
      fileUrl = saveFileToDrive(fileBlob, documento, apellidos);
    }
    
    saveToSheet(nombres, apellidos, documento, telefono, email, institucion, categoria, fileUrl);
    sendConfirmationEmail(email, nombres);
    
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      message: 'Inscripción realizada correctamente'
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    Logger.log('Error: ' + error);
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function saveFileToDrive(fileBlob, documento, apellidos) {
  try {
    const folder = DriveApp.getFolderById(DRIVE_FOLDER_ID);
    const timestamp = new Date().getTime();
    const fileName = `Comprobante_${apellidos}_${documento}_${timestamp}`;
    
    const file = folder.createFile(fileBlob);
    file.setName(fileName);
    file.setSharing(DriveApp.Access.ANYONE, DriveApp.Permission.VIEW);
    
    return file.getUrl();
    
  } catch (error) {
    Logger.log('Error al guardar archivo: ' + error);
    return '';
  }
}

function saveToSheet(nombres, apellidos, documento, telefono, email, institucion, categoria, fileUrl) {
  try {
    const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
    let sheet = spreadsheet.getSheetByName(SHEET_NAME);
    
    if (!sheet) {
      sheet = spreadsheet.insertSheet(SHEET_NAME);
      
      const headers = [
        'Fecha',
        'Hora',
        'Nombres',
        'Apellidos',
        'Documento',
        'Teléfono',
        'Email',
        'Institución',
        'Categoría',
        'Comprobante (URL)'
      ];
      sheet.appendRow(headers);
    }
    
    const now = new Date();
    const fecha = Utilities.formatDate(now, Session.getScriptTimeZone(), 'dd/MM/yyyy');
    const hora = Utilities.formatDate(now, Session.getScriptTimeZone(), 'HH:mm:ss');
    
    const row = [
      fecha,
      hora,
      nombres,
      apellidos,
      documento,
      telefono,
      email,
      institucion,
      categoria,
      fileUrl
    ];
    
    sheet.appendRow(row);
    
  } catch (error) {
    Logger.log('Error al guardar en sheet: ' + error);
  }
}

function sendConfirmationEmail(email, nombres) {
  try {
    const subject = '✅ Confirmación de Inscripción a la Expo';
    
    const htmlBody = `
      <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9; border-radius: 10px;">
            <h2 style="color: #667eea; text-align: center;">¡Bienvenido a la Expo!</h2>
            
            <p>Hola <strong>${nombres}</strong>,</p>
            
            <p>Hemos recibido tu inscripción correctamente. Tu solicitud ha sido registrada en nuestro sistema.</p>
            
            <div style="background-color: #e8f5e9; padding: 15px; border-left: 4px solid #4caf50; margin: 20px 0;">
              <p style="margin: 0;">
                <strong>✓ Inscripción confirmada</strong><br>
                Te notificaremos cualquier actualización a este correo.
              </p>
            </div>
            
            <p><strong>Próximos pasos:</strong></p>
            <ul>
              <li>Mantén tu comprobante de pago a mano</li>
              <li>Revisa tu correo para futuras comunicaciones</li>
              <li>Si tienes dudas, no dudes en contactarnos</li>
            </ul>
            
            <p style="border-top: 1px solid #ddd; padding-top: 20px; margin-top: 30px; font-size: 12px; color: #999; text-align: center;">
              Este es un correo automático, por favor no respondas a este mensaje.
            </p>
          </div>
        </body>
      </html>
    `;
    
    GmailApp.sendEmail(email, subject, '', {
      htmlBody: htmlBody,
      noReply: true
    });
    
  } catch (error) {
    Logger.log('Error al enviar correo: ' + error);
  }
}