// File URLs isolate the source images, blocking the canvas sprite reader.
// The repository and zip both ship a self-contained offline build.
if (location.protocol === 'file:') location.replace('../Lindenhain.html')
