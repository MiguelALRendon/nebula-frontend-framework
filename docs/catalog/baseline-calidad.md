---
id: ref-baseline-calidad
title: Linea base de calidad de los componentes
type: reference
status: current
source: code
last_verified: 2026-12-19
symbols: [scripts/baseline-report.mjs, stryker-config.json, vitest.config.ts]
related: [adr-0012]
---

# Linea base de calidad de los componentes

Generada por `npm run baseline -w @miguelalrendon/ui` el 2026-12-13. Umbral exigido al cierre de la epica: 80 % de cobertura y 60 % de mutacion (AC-056.3). Las filas de HITO-006, HITO-007, HITO-008, HITO-009, HITO-010, HITO-012 y las de US-035 y US-036 de HITO-013 se añadieron a mano con la cobertura medida en local; su mutación se mide en CI. Las filas de las catorce gráficas y la leyenda de US-039 a US-042 de HITO-014 se añadieron a mano con la cobertura medida en local. Tras la auditoría del 2026-12-18 se actualizaron las filas de las gráficas y se añadieron las piezas internas `ChartCursorPlot`, `ChartDataTable`, `ChartThresholdList` y `ChartYAxis`. Las filas de `NebulaStat`, `NebulaTimeline`, `NebulaStatusPipeline` y `NebulaApprovalTrail` de US-043 y US-044 de HITO-015 se añadieron a mano con la cobertura medida en local. Las filas de `NebulaDivider`, `NebulaStack`, `NebulaGrid`, `NebulaScrollArea`, `NebulaKbd` y `NebulaPrintView` de US-047 y US-065 de HITO-016 se añadieron a mano con la cobertura medida en local; `NebulaDocumentViewer` vive en la subruta `@miguelalrendon/ui/document-viewer`, no se exporta desde la raíz y su cobertura (100 % líneas, 87.91 % ramas, 100 % funciones, 96.02 % sentencias) consta en su registro de validación. HITO-013 actualizó a mano la cobertura de los componentes que integró al servicio de capas y, tras la auditoría del 2026-12-15, la de `NebulaPopover`, `NebulaWindowManager`, `NebulaTour` y `NebulaFloatingWindow`. `NebulaGanttChart` (US-061, parte del Gantt de HITO-017) se añadió a mano con la cobertura medida en local, junto con la lógica de `utils/gantt*.ts` y `utils/lazy/gantt.ts` (97 a 100 %); `NebulaResourceScheduler` y `NebulaOrgChart` (US-061) se añadieron a mano con la cobertura medida en local, junto con `OrgBranch` y la lógica de `utils/schedulerModel.ts` y `utils/orgModel.ts` (98 a 100 %). `NebulaRichTextEditor` y `NebulaFlowEditor` (US-062) se añadieron a mano con la cobertura medida en local, junto con la lógica de `utils/richTextHtml.ts`, `utils/richTextTools.ts`, `utils/flowModel.ts` y los cargadores `utils/lazy/richText.ts` y `utils/lazy/flow.ts` (92 a 100 %); su mutación se mide solo en CI. Tras la auditoría del 2026-12-18 se añadió `utils/useToday.ts` (100 %) y la cobertura de los componentes de HITO-017 se volvió a medir. `NebulaVirtualTable`, `NebulaPivotTable` y `NebulaEditableLineGrid` (US-063 de HITO-018) se añadieron a mano con la cobertura medida en local, junto con la lógica de `utils/pivot.ts`, `utils/lineGrid.ts`, `utils/gridNav.ts` y `utils/virtualWindow.ts` (100 %); su mutación se mide solo en CI. `NebulaWidgetBoard` y `NebulaCommandPalette` (US-064 de HITO-018) se añadieron a mano con la cobertura medida en local, junto con la lógica de `utils/gridLayout.ts`, `utils/commandSearch.ts` y `utils/hotkeyMatch.ts` (100 %); su mutación se mide solo en CI. Tras la auditoría del 2026-12-18 se añadió `utils/amount.ts` (100 %), `utils/gridNav.ts` ganó `posOf` y su prueba propia, `utils/lineGrid.ts` ganó `rowLimit` y la cobertura de los componentes de HITO-018 se volvió a medir en local (check:changed contra aa94c55: 99.19 % sentencias, 97.38 % ramas). Las filas de los 24 componentes existentes, `NebulaDialog`, `NebulaFloatingWindow` y las piezas `CalendarGrid`, `WindowFrame`, `TagChip` y `useTokenSize` se actualizaron a mano en el incremento 2 de HITO-019 con la cobertura medida en local el 2026-12-19; su mutación se mide solo en CI.

| Componente | Archivo | lines | branches | functions | statements | Mutacion | Auditoria WCAG 2.2 AA |
|---|---|---|---|---|---|---|---|
| NebulaProvider | `packages/ui/src/components/NebulaProvider.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaButton | `packages/ui/src/components/NebulaButton.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaIcon | `packages/ui/src/components/NebulaIcon.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaLoader | `packages/ui/src/components/NebulaLoader.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaBadge | `packages/ui/src/components/NebulaBadge.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaAvatar | `packages/ui/src/components/NebulaAvatar.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaAvatarStack | `packages/ui/src/components/NebulaAvatarStack.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaProgress | `packages/ui/src/components/NebulaProgress.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaSkeleton | `packages/ui/src/components/NebulaSkeleton.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaCard | `packages/ui/src/components/NebulaCard.vue` | 100.00 % | 85.71 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaField | `packages/ui/src/components/NebulaField.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaSelect | `packages/ui/src/components/NebulaSelect.vue` | 100.00 % | 93.87 % | 100.00 % | 98.07 % | pendiente de CI | pendiente |
| NebulaDatePicker | `packages/ui/src/components/NebulaDatePicker.vue` | 100.00 % | 98.52 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaObjectPicker | `packages/ui/src/components/NebulaObjectPicker.vue` | 97.91 % | 100.00 % | 96.66 % | 98.33 % | pendiente de CI | pendiente |
| NebulaSwitch | `packages/ui/src/components/NebulaSwitch.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaCheckbox | `packages/ui/src/components/NebulaCheckbox.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaSegmented | `packages/ui/src/components/NebulaSegmented.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaDialog | `packages/ui/src/components/NebulaDialog.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaFloatingWindow | `packages/ui/src/components/NebulaFloatingWindow.vue` | 93.33 % | 100.00 % | 83.33 % | 93.75 % | pendiente de CI | pendiente |
| NebulaFloatingBar | `packages/ui/src/components/NebulaFloatingBar.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaGlassMenu | `packages/ui/src/components/NebulaGlassMenu.vue` | 100.00 % | 98.00 % | 94.73 % | 98.61 % | pendiente de CI | pendiente |
| NebulaToastHost | `packages/ui/src/components/NebulaToastHost.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaTooltipHost | `packages/ui/src/components/NebulaTooltipHost.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaRadio | `packages/ui/src/components/NebulaRadio.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | 93.48 % | pendiente |
| NebulaRadioGroup | `packages/ui/src/components/NebulaRadioGroup.vue` | 100.00 % | 87.50 % | 100.00 % | 97.29 % | 90.38 % | pendiente |
| NebulaCheckboxGroup | `packages/ui/src/components/NebulaCheckboxGroup.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente |
| NebulaSlider | `packages/ui/src/components/NebulaSlider.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | 95.16 % | pendiente |
| NebulaRangeSlider | `packages/ui/src/components/NebulaRangeSlider.vue` | 100.00 % | 97.91 % | 100.00 % | 98.79 % | 88.12 % | pendiente |
| NebulaNumberInput | `packages/ui/src/components/NebulaNumberInput.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | 95.00 % | pendiente |
| NebulaCurrencyInput | `packages/ui/src/components/NebulaCurrencyInput.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente |
| NebulaPercentInput | `packages/ui/src/components/NebulaPercentInput.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | 82.61 % | pendiente |
| NebulaMaskedInput | `packages/ui/src/components/NebulaMaskedInput.vue` | 100.00 % | 96.15 % | 100.00 % | 100.00 % | 92.73 % | pendiente |
| NebulaPasswordInput | `packages/ui/src/components/NebulaPasswordInput.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente |
| NebulaSearchInput | `packages/ui/src/components/NebulaSearchInput.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | 91.94 % | pendiente |
| NebulaTextarea | `packages/ui/src/components/NebulaTextarea.vue` | 100.00 % | 97.77 % | 100.00 % | 100.00 % | 87.80 % | pendiente |
| NebulaTimePicker | `packages/ui/src/components/NebulaTimePicker.vue` | 100.00 % | 91.17 % | 100.00 % | 97.61 % | 79.83 % | pendiente |
| NebulaDateTimePicker | `packages/ui/src/components/NebulaDateTimePicker.vue` | 96.82 % | 93.22 % | 88.23 % | 94.80 % | 82.05 % | pendiente |
| NebulaDateRangePicker | `packages/ui/src/components/NebulaDateRangePicker.vue` | 95.83 % | 92.68 % | 90.90 % | 95.08 % | 84.71 % | pendiente |
| NebulaMonthPicker | `packages/ui/src/components/NebulaMonthPicker.vue` | 100.00 % | 93.54 % | 100.00 % | 98.73 % | 88.39 % | pendiente |
| NebulaCombobox | `packages/ui/src/components/NebulaCombobox.vue` | 100.00 % | 99.06 % | 100.00 % | 99.29 % | 86.64 % | pendiente |
| NebulaMultiSelect | `packages/ui/src/components/NebulaMultiSelect.vue` | 100.00 % | 98.73 % | 100.00 % | 100.00 % | 88.76 % | pendiente |
| NebulaTagInput | `packages/ui/src/components/NebulaTagInput.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | 94.67 % | pendiente |
| NebulaCascader | `packages/ui/src/components/NebulaCascader.vue` | 100.00 % | 94.79 % | 100.00 % | 97.12 % | 88.71 % | pendiente |
| NebulaRating | `packages/ui/src/components/NebulaRating.vue` | 100.00 % | 98.33 % | 100.00 % | 100.00 % | 96.49 % | pendiente |
| NebulaOtpInput | `packages/ui/src/components/NebulaOtpInput.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | 86.59 % | pendiente |
| NebulaFileUpload | `packages/ui/src/components/NebulaFileUpload.vue` | 100.00 % | 96.61 % | 100.00 % | 100.00 % | 90.10 % | pendiente |
| NebulaFormField | `packages/ui/src/components/NebulaFormField.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaFormSection | `packages/ui/src/components/NebulaFormSection.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaReadonlyField | `packages/ui/src/components/NebulaReadonlyField.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaFormActions | `packages/ui/src/components/NebulaFormActions.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaAutosaveIndicator | `packages/ui/src/components/NebulaAutosaveIndicator.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaForm | `packages/ui/src/components/NebulaForm.vue` | 100.00 % | 98.59 % | 100.00 % | 99.14 % | pendiente de CI | pendiente |
| NebulaTable | `packages/ui/src/components/NebulaTable.vue` | 100.00 % | 98.29 % | 98.61 % | 98.48 % | pendiente de CI | pendiente |
| NebulaPagination | `packages/ui/src/components/NebulaPagination.vue` | 100.00 % | 97.72 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaTableToolbar | `packages/ui/src/components/NebulaTableToolbar.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaColumnChooser | `packages/ui/src/components/NebulaColumnChooser.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaFilterChips | `packages/ui/src/components/NebulaFilterChips.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaQueryBuilder | `packages/ui/src/components/NebulaQueryBuilder.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaList | `packages/ui/src/components/NebulaList.vue` | 100.00 % | 98.18 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaListItem | `packages/ui/src/components/NebulaListItem.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaDescriptionList | `packages/ui/src/components/NebulaDescriptionList.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaTree | `packages/ui/src/components/NebulaTree.vue` | 100.00 % | 96.25 % | 100.00 % | 98.62 % | pendiente de CI | pendiente |
| NebulaTreeSelect | `packages/ui/src/components/NebulaTreeSelect.vue` | 96.96 % | 93.84 % | 92.00 % | 94.93 % | pendiente de CI | pendiente |
| NebulaTransfer | `packages/ui/src/components/NebulaTransfer.vue` | 100.00 % | 96.29 % | 100.00 % | 98.97 % | pendiente de CI | pendiente |
| NebulaEmptyState | `packages/ui/src/components/NebulaEmptyState.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaSortableList | `packages/ui/src/components/NebulaSortableList.vue` | 100.00 % | 97.01 % | 100.00 % | 99.26 % | pendiente de CI | pendiente |
| NebulaSidebar | `packages/ui/src/components/NebulaSidebar.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaTopbar | `packages/ui/src/components/NebulaTopbar.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaTabStrip | `packages/ui/src/components/NebulaTabStrip.vue` | 98.16 % | 96.49 % | 95.00 % | 97.67 % | pendiente de CI | pendiente |
| NebulaAppContainer | `packages/ui/src/components/NebulaAppContainer.vue` | 100.00 % | 97.14 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaTabs | `packages/ui/src/components/NebulaTabs.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaBreadcrumb | `packages/ui/src/components/NebulaBreadcrumb.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaSteps | `packages/ui/src/components/NebulaSteps.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaAccordion | `packages/ui/src/components/NebulaAccordion.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaDropdown | `packages/ui/src/components/NebulaDropdown.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaSplitButton | `packages/ui/src/components/NebulaSplitButton.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaLink | `packages/ui/src/components/NebulaLink.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaPageHeader | `packages/ui/src/components/NebulaPageHeader.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaAnchorNav | `packages/ui/src/components/NebulaAnchorNav.vue` | 98.27 % | 86.84 % | 100.00 % | 96.15 % | pendiente de CI | pendiente |
| NebulaAlert | `packages/ui/src/components/NebulaAlert.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaBanner | `packages/ui/src/components/NebulaBanner.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaResult | `packages/ui/src/components/NebulaResult.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaConfirm | `packages/ui/src/components/NebulaConfirm.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaPrompt | `packages/ui/src/components/NebulaPrompt.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaStatusDot | `packages/ui/src/components/NebulaStatusDot.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaCounterBadge | `packages/ui/src/components/NebulaCounterBadge.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaTag | `packages/ui/src/components/NebulaTag.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaChip | `packages/ui/src/components/NebulaChip.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaSkeletonGroup | `packages/ui/src/components/NebulaSkeletonGroup.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaProgressRing | `packages/ui/src/components/NebulaProgressRing.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaNotificationCenter | `packages/ui/src/components/NebulaNotificationCenter.vue` | 100.00 % | 97.05 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaAreaChart | `packages/ui/src/charts/NebulaAreaChart.vue` | 100.00 % | 91.17 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaBarChart | `packages/ui/src/charts/NebulaBarChart.vue` | 100.00 % | 94.44 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaDonutChart | `packages/ui/src/charts/NebulaDonutChart.vue` | 100.00 % | 95.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaSparkline | `packages/ui/src/charts/NebulaSparkline.vue` | 100.00 % | 95.65 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaDrawer | `packages/ui/src/components/NebulaDrawer.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaPopover | `packages/ui/src/components/NebulaPopover.vue` | 100.00 % | 95.23 % | 96.15 % | 97.75 % | pendiente de CI | pendiente |
| NebulaContextMenu | `packages/ui/src/components/NebulaContextMenu.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaBottomSheet | `packages/ui/src/components/NebulaBottomSheet.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaLightbox | `packages/ui/src/components/NebulaLightbox.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaHotkeysHelp | `packages/ui/src/components/NebulaHotkeysHelp.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaWindowManager | `packages/ui/src/components/NebulaWindowManager.vue` | 100.00 % | 92.03 % | 100.00 % | 97.63 % | pendiente de CI | pendiente |
| NebulaTour | `packages/ui/src/components/NebulaTour.vue` | 100.00 % | 95.18 % | 100.00 % | 97.90 % | pendiente de CI | pendiente |
| NebulaLineChart | `packages/ui/src/components/NebulaLineChart.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaStackedBarChart | `packages/ui/src/components/NebulaStackedBarChart.vue` | 99.10 % | 96.22 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaHorizontalBarChart | `packages/ui/src/components/NebulaHorizontalBarChart.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaComboChart | `packages/ui/src/components/NebulaComboChart.vue` | 100.00 % | 92.59 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaGaugeChart | `packages/ui/src/components/NebulaGaugeChart.vue` | 100.00 % | 90.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaFunnelChart | `packages/ui/src/components/NebulaFunnelChart.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaWaterfallChart | `packages/ui/src/components/NebulaWaterfallChart.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaBulletChart | `packages/ui/src/components/NebulaBulletChart.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaHeatmapChart | `packages/ui/src/components/NebulaHeatmapChart.vue` | 100.00 % | 97.29 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaTreemapChart | `packages/ui/src/components/NebulaTreemapChart.vue` | 100.00 % | 88.88 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaRadarChart | `packages/ui/src/components/NebulaRadarChart.vue` | 100.00 % | 97.82 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaScatterChart | `packages/ui/src/components/NebulaScatterChart.vue` | 100.00 % | 94.44 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaCalendarHeatmap | `packages/ui/src/components/NebulaCalendarHeatmap.vue` | 100.00 % | 95.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaChartLegend | `packages/ui/src/components/NebulaChartLegend.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| ChartCursorPlot | `packages/ui/src/components/internal/ChartCursorPlot.vue` | 100.00 % | 95.45 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| ChartDataTable | `packages/ui/src/components/internal/ChartDataTable.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| ChartThresholdList | `packages/ui/src/components/internal/ChartThresholdList.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| ChartYAxis | `packages/ui/src/components/internal/ChartYAxis.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaStat | `packages/ui/src/components/NebulaStat.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaTimeline | `packages/ui/src/components/NebulaTimeline.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaStatusPipeline | `packages/ui/src/components/NebulaStatusPipeline.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaApprovalTrail | `packages/ui/src/components/NebulaApprovalTrail.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaDiffViewer | `packages/ui/src/components/NebulaDiffViewer.vue` | 100.00 % | 98.50 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaActivityFeed | `packages/ui/src/components/NebulaActivityFeed.vue` | 100.00 % | 96.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaCommentThread | `packages/ui/src/components/NebulaCommentThread.vue` | 97.89 % | 97.14 % | 95.65 % | 98.24 % | pendiente de CI | pendiente |
| CommentComposer | `packages/ui/src/components/internal/CommentComposer.vue` | 100.00 % | 86.00 % | 100.00 % | 95.58 % | pendiente de CI | pendiente |
| CommentItem | `packages/ui/src/components/internal/CommentItem.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaDivider | `packages/ui/src/components/NebulaDivider.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaStack | `packages/ui/src/components/NebulaStack.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaGrid | `packages/ui/src/components/NebulaGrid.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaScrollArea | `packages/ui/src/components/NebulaScrollArea.vue` | 100.00 % | 90.62 % | 100.00 % | 97.56 % | pendiente de CI | pendiente |
| NebulaKbd | `packages/ui/src/components/NebulaKbd.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaPrintView | `packages/ui/src/components/NebulaPrintView.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaGanttChart | `packages/ui/src/components/NebulaGanttChart.vue` | 100.00 % | 89.93 % | 100.00 % | 99.13 % | pendiente de CI | pendiente |
| NebulaResourceScheduler | `packages/ui/src/components/NebulaResourceScheduler.vue` | 100.00 % | 94.73 % | 100.00 % | 99.09 % | pendiente de CI | pendiente |
| NebulaOrgChart | `packages/ui/src/components/NebulaOrgChart.vue` | 100.00 % | 95.34 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| OrgBranch | `packages/ui/src/components/internal/OrgBranch.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaRichTextEditor | `packages/ui/src/components/NebulaRichTextEditor.vue` | 100.00 % | 93.82 % | 100.00 % | 97.22 % | pendiente de CI | pendiente |
| NebulaFlowEditor | `packages/ui/src/components/NebulaFlowEditor.vue` | 100.00 % | 96.77 % | 100.00 % | 98.81 % | pendiente de CI | pendiente |
| useToday | `packages/ui/src/utils/useToday.ts` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaVirtualTable | `packages/ui/src/components/NebulaVirtualTable.vue` | 100.00 % | 95.18 % | 97.61 % | 97.41 % | pendiente de CI | pendiente |
| NebulaPivotTable | `packages/ui/src/components/NebulaPivotTable.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| NebulaEditableLineGrid | `packages/ui/src/components/NebulaEditableLineGrid.vue` | 100.00 % | 96.15 % | 100.00 % | 99.37 % | pendiente de CI | pendiente |
| NebulaWidgetBoard | `packages/ui/src/components/NebulaWidgetBoard.vue` | 100.00 % | 94.89 % | 100.00 % | 99.35 % | pendiente de CI | pendiente |
| NebulaCommandPalette | `packages/ui/src/components/NebulaCommandPalette.vue` | 100.00 % | 98.27 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| CalendarGrid | `packages/ui/src/components/internal/CalendarGrid.vue` | 100.00 % | 97.50 % | 100.00 % | 98.61 % | pendiente de CI | pendiente |
| WindowFrame | `packages/ui/src/components/internal/WindowFrame.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| TagChip | `packages/ui/src/components/internal/TagChip.vue` | 100.00 % | 100.00 % | 100.00 % | 100.00 % | pendiente de CI | pendiente |
| useTokenSize | `packages/ui/src/utils/useTokenSize.ts` | 100.00 % | 83.33 % | 100.00 % | 93.33 % | pendiente de CI | pendiente |
