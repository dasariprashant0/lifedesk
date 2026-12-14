import { itemToIcs, type IcsItem } from '@munshi/core';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import i18n from '@/i18n';
import { clearShared } from '@/services/backup';

/** One item as a calendar file, for Google Calendar, Outlook or a family calendar. False if it can't be one. */
export async function shareCalendarFile(item: IcsItem): Promise<boolean> {
  const ics = itemToIcs(item, Date.now());
  if (!ics) return false;
  clearShared('lifedesk-event-');
  const file = new File(Paths.cache, `lifedesk-event-${item.id}.ics`);
  file.create();
  await file.write(ics);
  await Sharing.shareAsync(file.uri, {
    mimeType: 'text/calendar',
    dialogTitle: i18n.t('item.calendarTitle'),
  });
  return true;
}
