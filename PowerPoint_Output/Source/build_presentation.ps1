$ErrorActionPreference = 'Stop'
$OutputRoot = Join-Path $PSScriptRoot '..'
$OutputRoot = [System.IO.Path]::GetFullPath($OutputRoot)
$PptxPath = Join-Path $OutputRoot 'Final_Presentation.pptx'
$PdfPath = Join-Path $OutputRoot 'Final_Presentation.pdf'
$PreviewPath = Join-Path $OutputRoot 'Slide_Preview'
New-Item -ItemType Directory -Force -Path $PreviewPath | Out-Null

$script:W = 960.0
$script:H = 540.0
$script:Ink = 0x1D1818
$script:Muted = 0x625C5B
$script:Canvas = 0xF8F6F2
$script:White = 0xFFFFFF
$script:Red = 0xC8102E
$script:DeepRed = 0x7F091B
$script:SoftRed = 0xFEF2F3
$script:Yellow = 0xFFB81C
$script:SoftYellow = 0xFFF6DE
$script:Line = 0xE7E2DA
$script:Green = 0x24804A
$script:SoftGreen = 0xE8F4EA
$script:Dark = 0x191A1F
$script:Dark2 = 0x282A31
$script:Font = 'Aptos'

function Rgb([int]$hex) {
    $r = ($hex -shr 16) -band 255
    $g = ($hex -shr 8) -band 255
    $b = $hex -band 255
    return [int]($r + ($g -shl 8) + ($b -shl 16))
}

function Add-Box($slide, [double]$x, [double]$y, [double]$w, [double]$h, [int]$fill, [double]$radius = 12, [int]$stroke = -1) {
    $kind = if ($radius -gt 0) { 5 } else { 1 }
    $sh = $slide.Shapes.AddShape($kind, $x, $y, $w, $h)
    $sh.Fill.Solid()
    $sh.Fill.ForeColor.RGB = Rgb $fill
    if ($stroke -ge 0) {
        $sh.Line.Visible = -1
        $sh.Line.ForeColor.RGB = Rgb $stroke
        $sh.Line.Weight = 0.8
    } else {
        $sh.Line.Visible = 0
    }
    return $sh
}

function Add-Text($slide, [string]$text, [double]$x, [double]$y, [double]$w, [double]$h, [double]$size, [int]$color = -1, [bool]$bold = $false, [int]$align = 1, [int]$valign = 1, [string]$font = $script:Font) {
    if ($color -lt 0) { $color = $script:Ink }
    $text = $text.Replace('\n', [Environment]::NewLine)
    $tb = $slide.Shapes.AddTextbox(1, $x, $y, $w, $h)
    $tb.Fill.Visible = 0
    $tb.Line.Visible = 0
    $tf = $tb.TextFrame
    $tf.MarginLeft = 0
    $tf.MarginRight = 0
    $tf.MarginTop = 0
    $tf.MarginBottom = 0
    $tf.WordWrap = -1
    $tf.AutoSize = 0
    $tf.VerticalAnchor = $valign
    $tr = $tf.TextRange
    $tr.Text = $text
    $tr.Font.Name = $font
    $tr.Font.Size = $size
    $tr.Font.Bold = $bold
    $tr.Font.Color.RGB = Rgb $color
    $tr.ParagraphFormat.Alignment = $align
    $tr.ParagraphFormat.SpaceAfter = 0
    $tr.ParagraphFormat.SpaceBefore = 0
    $tb.Width = $w
    $tb.Height = $h
    return $tb
}

function Add-Line($slide, [double]$x1, [double]$y1, [double]$x2, [double]$y2, [int]$color, [double]$weight = 1.2, [bool]$arrow = $false) {
    $ln = $slide.Shapes.AddConnector(1, $x1, $y1, $x2, $y2)
    $ln.Line.ForeColor.RGB = Rgb $color
    $ln.Line.Weight = $weight
    if ($arrow) { $ln.Line.EndArrowheadStyle = 3 }
    return $ln
}

function Add-Pill($slide, [string]$label, [double]$x, [double]$y, [double]$w, [int]$bg, [int]$fg, [double]$fs = 11) {
    Add-Box $slide $x $y $w 25 $bg 12 | Out-Null
    Add-Text $slide $label ($x + 6) ($y + 4) ($w - 12) 17 $fs $fg $true 2 3 | Out-Null
}

function Add-Footer($slide, [int]$number, [string]$source) {
    Add-Line $slide 46 507 914 507 $script:Line 0.8 | Out-Null
    Add-Text $slide 'NHÓM 2  •  KHMT K24A' 48 515 245 16 9 $script:Muted $true | Out-Null
    Add-Text $slide $source 270 515 586 16 9 $script:Muted $false 2 | Out-Null
    Add-Text $slide ('0' + $number) 870 513 42 18 10 $script:Red $true 3 | Out-Null
}

function New-Slide($presentation, [int]$layout = 12) {
    $s = $presentation.Slides.Add($presentation.Slides.Count + 1, $layout)
    $s.FollowMasterBackground = 0
    $s.Background.Fill.Solid()
    $s.Background.Fill.ForeColor.RGB = Rgb $script:Canvas
    return $s
}

function Add-SectionTitle($slide, [string]$eyebrow, [string]$title, [string]$sub = '') {
    Add-Text $slide $eyebrow.ToUpperInvariant() 48 29 860 18 10 $script:Red $true | Out-Null
    Add-Text $slide $title 48 55 860 50 29 $script:Ink $true | Out-Null
    if ($sub) { Add-Text $slide $sub 49 108 850 27 14 $script:Muted $false | Out-Null }
}

function Build-Deck {
    $app = New-Object -ComObject PowerPoint.Application
    $app.Visible = -1
    $app.DisplayAlerts = 1
    $presentation = $app.Presentations.Add()
    $presentation.PageSetup.SlideWidth = $script:W
    $presentation.PageSetup.SlideHeight = $script:H

    # 01 — Cover / proposition
    $s = New-Slide $presentation
    Add-Box $s 0 0 960 540 $script:Canvas 0 | Out-Null
    Add-Box $s 620 0 340 540 $script:Dark 0 | Out-Null
    Add-Box $s 49 43 31 31 $script:Red 9 | Out-Null
    Add-Text $s 'J' 49 44 31 27 18 $script:White $true 2 3 | Out-Null
    Add-Text $s 'ĐỒ ÁN PHÂN TÍCH & THIẾT KẾ HỆ THỐNG' 94 49 470 18 10 $script:Muted $true | Out-Null
    Add-Text $s 'Quản lý bán hàng\nnhà hàng Jollibee' 49 122 527 122 39 $script:Ink $true | Out-Null
    Add-Box $s 51 272 52 4 $script:Yellow 2 | Out-Null
    Add-Text $s 'Từ gọi món đến doanh thu\ntrong một luồng vận hành số.' 50 296 500 62 21 $script:Muted $false | Out-Null
    Add-Pill $s '46 BÀN' 50 391 91 $script:SoftRed $script:Red 11
    Add-Pill $s '20 CHUÔNG RUNG' 149 391 145 $script:SoftYellow 0x8A5A00 11
    Add-Pill $s '4 VAI TRÒ' 302 391 102 $script:SoftGreen $script:Green 11
    Add-Text $s 'NHÓM 2  •  KHMT K24A' 51 470 360 20 11 $script:Muted $true | Out-Null
    Add-Text $s 'MÔ HÌNH ỨNG DỤNG WEB' 662 48 240 18 10 $script:Yellow $true | Out-Null
    Add-Text $s 'Một quy trình.\nMột nguồn dữ liệu.' 662 82 252 62 24 $script:White $true | Out-Null
    Add-Line $s 698 213 868 213 0x686A72 1.4 | Out-Null
    $roleX = @(664, 747, 830, 913)
    $roleLabels = @('KH', 'PV', 'TN', 'QL')
    $roleNames = @('Khách', 'Phục vụ', 'Thu ngân', 'Quản lý')
    for ($i = 0; $i -lt 4; $i++) {
        $fill = if ($i -eq 1) { $script:Yellow } elseif ($i -eq 0) { $script:Red } else { $script:Dark2 }
        Add-Box $s ($roleX[$i] - 20) 193 40 40 $fill 20 | Out-Null
        $ink = if ($i -eq 1) { $script:Ink } else { $script:White }
        Add-Text $s $roleLabels[$i] ($roleX[$i] - 20) 203 40 20 11 $ink $true 2 3 | Out-Null
        Add-Text $s $roleNames[$i] ($roleX[$i] - 36) 249 72 34 9 $script:White $false 2 | Out-Null
    }
    Add-Box $s 657 321 255 111 $script:Dark2 16 | Out-Null
    Add-Text $s 'TRỌNG TÂM' 677 340 210 17 10 $script:Yellow $true | Out-Null
    Add-Text $s 'Bàn • thực đơn • gọi món\nHóa đơn • thanh toán' 677 365 215 47 15 $script:White $true | Out-Null
    Add-Text $s '01 / 04' 840 489 72 20 10 0xC8C6C5 $true 3 | Out-Null

    # 02 — Problem and proposed flow
    $s = New-Slide $presentation
    Add-SectionTitle $s '01  /  Bài toán' 'Từ phiếu giấy sang luồng phục vụ đồng bộ' 'Số hóa các điểm bàn giao giúp giảm nhầm lẫn và nhìn rõ trạng thái đơn.'
    Add-Box $s 48 158 280 315 $script:White 16 $script:Line | Out-Null
    Add-Pill $s 'HIỆN TRẠNG' 66 176 112 $script:SoftRed $script:Red 10
    Add-Text $s 'Bàn giao thủ công' 67 214 235 28 19 $script:Ink $true | Out-Null
    $manual = @(
        @('01', 'Chọn món từ menu'),
        @('02', 'Ghi phiếu gọi món'),
        @('03', 'Chuyển yêu cầu xuống bếp'),
        @('04', 'Gọi chuông, báo tiền')
    )
    for ($i=0; $i -lt $manual.Count; $i++) {
        $yy = 260 + ($i * 43)
        Add-Box $s 68 $yy 27 27 $script:SoftRed 14 | Out-Null
        Add-Text $s $manual[$i][0] 68 $yy 27 26 9 $script:Red $true 2 3 | Out-Null
        Add-Text $s $manual[$i][1] 108 ($yy + 3) 190 21 12 $script:Ink ($i -eq 3) | Out-Null
    }
    Add-Text $s 'PHIẾU DỄ LẪN  •  MENU KHÓ CẬP NHẬT  •  CHỜ ĐỢI KHÓ THEO DÕI' 67 443 245 28 9 $script:Red $true | Out-Null

    Add-Box $s 352 158 560 315 $script:Dark 16 | Out-Null
    Add-Pill $s 'LUỒNG WEB ĐỀ XUẤT' 374 176 154 $script:Dark2 $script:Yellow 10
    Add-Text $s 'Theo dõi xuyên suốt từ bàn đến báo cáo' 374 214 498 27 19 $script:White $true | Out-Null
    $flowX = @(395, 520, 645, 770)
    $flowTop = @('KHÁCH', 'PHỤC VỤ', 'THU NGÂN', 'QUẢN LÝ')
    $flowSub = @('Xem bàn & menu\nGọi món', 'Ghi nhận đơn\nGán bàn / chuông', 'Rà hóa đơn\nXác nhận thu', 'Báo cáo\nQuản lý menu')
    for ($i=0; $i -lt 4; $i++) {
        $x = $flowX[$i]
        Add-Box $s $x 279 108 117 $script:Dark2 12 | Out-Null
        Add-Text $s ('0' + ($i + 1)) ($x + 12) 291 27 18 10 $script:Yellow $true | Out-Null
        Add-Text $s $flowTop[$i] ($x + 12) 317 84 18 10 $script:White $true | Out-Null
        Add-Text $s $flowSub[$i] ($x + 12) 344 88 43 11 0xD5D2D0 $false | Out-Null
        if ($i -lt 3) { Add-Line $s ($x + 110) 337 ($x + 123) 337 $script:Yellow 1.5 $true | Out-Null }
    }
    Add-Line $s 374 419 890 419 0x484A51 0.8 | Out-Null
    Add-Text $s 'Nhân viên vẫn phối hợp trực tiếp với bếp; hệ thống ghi nhận và điều phối đơn.' 374 435 495 20 11 0xD5D2D0 $false | Out-Null
    Add-Footer $s 2 'Nguồn: bản cuối.docx, Chương 1; README.md, phạm vi hệ thống.'

    # 03 — Functional scope and boundary
    $s = New-Slide $presentation
    Add-SectionTitle $s '02  /  Phạm vi' 'Bốn nhóm nghiệp vụ tạo thành một vòng phục vụ' 'Các vai trò dùng chung dữ liệu; thu ngân xác nhận giao dịch đã nhận trên hệ thống.'
    $cards = @(
        @{X=48; Y=163; W=204; Title='01  TÀI KHOẢN'; Count='UC01–02'; Body='Đăng ký • đăng nhập\nPhân quyền 4 vai trò'; Accent=$script:Red; Bg=$script:White},
        @{X=266; Y=163; W=204; Title='02  BÀN & GỌI MÓN'; Count='UC03–07'; Body='Xem bàn, thực đơn\nGọi món • ghi chú\nĐiều phối • xác nhận'; Accent=0xB16B00; Bg=$script:White},
        @{X=48; Y=304; W=204; Title='03  HÓA ĐƠN'; Count='UC08–08.2'; Body='Kiểm tra hóa đơn\nThu một / hai hình thức\nGhi nhận khoản bổ sung'; Accent=$script:Green; Bg=$script:White},
        @{X=266; Y=304; W=204; Title='04  QUẢN TRỊ'; Count='UC09–12'; Body='Thực đơn • sơ đồ bàn\nNhân viên • doanh thu'; Accent=0x3658A7; Bg=$script:White}
    )
    foreach ($c in $cards) {
        Add-Box $s $c.X $c.Y $c.W 123 $c.Bg 14 $script:Line | Out-Null
        Add-Box $s $c.X $c.Y 5 123 $c.Accent 2 | Out-Null
        Add-Text $s $c.Title ($c.X + 16) ($c.Y + 14) 175 16 9 $script:Muted $true | Out-Null
        Add-Text $s $c.Count ($c.X + 16) ($c.Y + 36) 175 23 16 $c.Accent $true | Out-Null
        Add-Text $s $c.Body ($c.X + 16) ($c.Y + 65) 175 48 11 $script:Ink $false | Out-Null
    }
    Add-Box $s 494 163 418 276 $script:Dark 16 | Out-Null
    Add-Text $s 'RANH GIỚI RÕ RÀNG' 519 185 370 19 10 $script:Yellow $true | Out-Null
    Add-Text $s 'Thu ngân xác nhận;\nngân hàng không kết nối trực tiếp.' 519 216 360 50 21 $script:White $true | Out-Null
    Add-Line $s 519 281 887 281 0x484A51 0.8 | Out-Null
    Add-Text $s 'TRONG HỆ THỐNG' 519 297 160 16 9 0xB8B5B3 $true | Out-Null
    Add-Text $s 'Ghi nhận tiền mặt + QR\nhoặc thanh toán bổ sung' 519 320 340 44 14 $script:White $true | Out-Null
    Add-Text $s 'NGOÀI PHẠM VI' 519 377 160 16 9 0xB8B5B3 $true | Out-Null
    Add-Text $s 'Quản lý kho • cổng QR ngân hàng\nNhiều chi nhánh • giao hàng bên thứ ba' 519 399 370 34 12 0xD5D2D0 $false | Out-Null
    Add-Text $s 'TÁC NHÂN' 49 450 80 16 9 $script:Muted $true | Out-Null
    Add-Pill $s 'Khách hàng' 128 444 94 $script:SoftRed $script:Red 10
    Add-Pill $s 'Phục vụ' 230 444 79 $script:SoftYellow 0x8A5A00 10
    Add-Pill $s 'Thu ngân' 317 444 83 $script:SoftGreen $script:Green 10
    Add-Pill $s 'Quản lý' 408 444 78 $script:SoftRed $script:Red 10
    Add-Footer $s 3 'Nguồn: README.md, mục Mục tiêu & Phạm vi; thuyết trình.docx.'

    # 04 — Architecture and conceptual model
    $s = New-Slide $presentation
    Add-SectionTitle $s '03  /  Thiết kế hệ thống' 'Kiến trúc web 3 lớp, dữ liệu bám theo nghiệp vụ' 'Bản demo kết nối trải nghiệm người dùng với 12 nhóm Use Case và mô hình lớp hệ thống.'
    $layers = @(
        @{X=48; W=244; N='01'; T='GIAO DIỆN WEB'; D='Jollibee_GD.web'; S='Khách hàng • Phục vụ\nThu ngân • Quản lý'; C=$script:Red; B=$script:White},
        @{X=322; W=314; N='02'; T='DỊCH VỤ ỨNG DỤNG'; D='Jollibee_DichVu.app'; S='Tài khoản • Bàn & thực đơn\nGọi món • Hóa đơn & báo cáo'; C=0xB16B00; B=$script:White},
        @{X=666; W=246; N='03'; T='CƠ SỞ DỮ LIỆU'; D='Jollibee_CSDL.db'; S='Lưu trạng thái, đơn gọi món\nvà bản ghi thanh toán'; C=$script:Green; B=$script:White}
    )
    foreach ($l in $layers) {
        Add-Box $s $l.X 164 $l.W 139 $l.B 14 $script:Line | Out-Null
        Add-Text $s $l.N ($l.X + 16) 179 30 16 10 $l.C $true | Out-Null
        Add-Text $s $l.T ($l.X + 50) 179 ($l.W - 65) 16 9 $script:Muted $true | Out-Null
        Add-Text $s $l.D ($l.X + 16) 209 ($l.W - 32) 25 17 $script:Ink $true | Out-Null
        Add-Text $s $l.S ($l.X + 16) 244 ($l.W - 30) 42 11 $script:Muted $false | Out-Null
    }
    Add-Line $s 293 235 316 235 $script:Red 1.8 $true | Out-Null
    Add-Line $s 637 235 659 235 $script:Red 1.8 $true | Out-Null

    Add-Text $s 'MÔ HÌNH LỚP  /  13 LỚP • 5 NHÓM' 49 327 846 18 10 $script:Red $true | Out-Null
    $domains = @(
        @{X=48; W=166; N='06'; T='Người dùng\n& vai trò'},
        @{X=222; W=166; N='02'; T='Bàn ăn\n& thực đơn'},
        @{X=396; W=166; N='02'; T='Gọi món\n& điều phối'},
        @{X=570; W=166; N='02'; T='Hóa đơn\n& thanh toán'},
        @{X=744; W=168; N='01'; T='Báo cáo\ndoanh thu'}
    )
    foreach ($d in $domains) {
        Add-Box $s $d.X 356 $d.W 85 $script:White 12 $script:Line | Out-Null
        Add-Text $s $d.N ($d.X + 12) 369 32 22 17 $script:Red $true | Out-Null
        Add-Text $s $d.T ($d.X + 50) 368 ($d.W - 59) 49 11 $script:Ink $true | Out-Null
    }
    Add-Box $s 48 457 864 31 $script:SoftYellow 10 | Out-Null
    Add-Text $s 'BÀN  →  MÓN  →  ĐƠN  →  HÓA ĐƠN  →  THANH TOÁN  →  DOANH THU' 66 465 828 17 11 0x8A5A00 $true 2 | Out-Null
    Add-Footer $s 4 'Nguồn: thuyết trình.docx, Sơ đồ Class; README.md, kiến trúc & use case.'

    $presentation.SaveAs($PptxPath, 24)
    $presentation.Export($PreviewPath, 'PNG', 1920, 1080)
    $presentation.Close()
    $app.Quit()
    [System.Runtime.InteropServices.Marshal]::ReleaseComObject($presentation) | Out-Null
    [System.Runtime.InteropServices.Marshal]::ReleaseComObject($app) | Out-Null
    & python (Join-Path $PSScriptRoot 'normalize_deck.py') $PptxPath
    if ($LASTEXITCODE -ne 0) { throw 'PowerPoint text normalization failed.' }
    & python (Join-Path $PSScriptRoot 'make_previews.py') $OutputRoot $PptxPath
    if ($LASTEXITCODE -ne 0) { throw 'Preview/PDF generation failed.' }
}

Build-Deck
Write-Output "Created: $PptxPath"
Write-Output "Created: $PdfPath"
Write-Output "Slides exported to: $PreviewPath"
