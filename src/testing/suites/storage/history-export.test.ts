/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0
 */
import { runEntry } from '../../run-entry';
import { registerHistoryExportTests } from './history-export.suite';

await runEntry({
  suite: '历史导出 · 多维筛选与纸墨状态栏',
  register: registerHistoryExportTests,
});
