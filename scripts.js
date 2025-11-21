const sheets = SpreadsheetApp.openByUrl("https://docs.google.com/spreadsheets/d/1NTJv8fq0QgRZqfdMpXWCUVSgmGyeqGBOBDAWWaZb53A/edit?gid=86188001#gid=86188001");

const sheet = sheets.getSheetByName("Sheet5");


function doPost(e) {
  let data =e.parameter;
  sheet.appendRow([data.ProfileID,data.Name,data.NIC,data.Mobile,data.Address,data.Email,data.Image,data.Username,data.Password]);
  return ContentService.createTextOutput('Success');
  
}


const sheets = SpreadsheetApp.openByUrl("https://docs.google.com/spreadsheets/d/1NTJv8fq0QgRZqfdMpXWCUVSgmGyeqGBOBDAWWaZb53A/edit?gid=86188001#gid=86188001");

const sheet = sheets.getSheetByName("Profiles");


function doPost(e) {
  let data =e.parameter;
  sheet.appendRow([data.ProfileID,data.Name,data.NIC,data.Mobile,data.Address,data.Email,data.Image,data.Username,data.Password]);
  return ContentService.createTextOutput('Success');
  
}
