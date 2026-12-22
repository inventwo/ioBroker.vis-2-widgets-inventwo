import type { RxWidgetInfoAttributesField } from '@iobroker/types-vis-2';

/**
 * Settings to block the operation of a widget: "Read only" (also usable with a binding) and a lock datapoint. The
 * widget asks `isLocked()` of InventwoGeneric.
 *
 * @param hidden condition under which the fields make no sense, e.g. a widget type that never writes
 */
export function createLockFields(hidden?: string): RxWidgetInfoAttributesField[] {
    const noLockOid = '!data.lockOid || data.lockOid == "nothing_selected"';
    return [
        {
            name: 'readOnly',
            type: 'checkbox',
            label: 'read_only',
            default: false,
            hidden,
        },
        {
            name: 'lockOid',
            type: 'id',
            label: 'lock_oid',
            tooltip: 'lock_oid_tooltip',
            hidden,
        },
        {
            name: 'lockInvert',
            type: 'checkbox',
            label: 'lock_invert',
            default: false,
            hidden: hidden ? `${hidden} || ${noLockOid}` : noLockOid,
        },
    ] as RxWidgetInfoAttributesField[];
}
