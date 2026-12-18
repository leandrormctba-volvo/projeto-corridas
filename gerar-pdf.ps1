# Gera os dois PDFs da apresentacao (computador e celular) usando o Microsoft Edge.
# Rode de novo sempre que mudar o conteudo: .\gerar-pdf.ps1
$edge = @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
$pagina = ([Uri](Join-Path $PSScriptRoot 'index.html')).AbsoluteUri
$perfil = Join-Path $env:TEMP 'projeto-corridas-pdf'
foreach ($p in @(@('paisagem', 'Projeto-Corridas.pdf'), @('retrato', 'Projeto-Corridas-celular.pdf'))) {
  $saida = Join-Path $PSScriptRoot $p[1]
  Start-Process $edge "--headless=new --disable-gpu --user-data-dir=`"$perfil`" --no-pdf-header-footer --virtual-time-budget=10000 --print-to-pdf=`"$saida`" `"$($pagina)?pdf=$($p[0])`"" -Wait
  Get-Item $saida | Select-Object Name, Length
}
