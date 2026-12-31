import { cronJobs } from 'convex/server';
import { internal } from './_generated/api';

const crons = cronJobs();
crons.daily('stare kody z emailu', { hourUTC: 2, minuteUTC: 30 }, internal.mail.sweep, {});
crons.daily('opustene rodiny', { hourUTC: 2, minuteUTC: 45 }, internal.family.sweep, {});
crons.interval('stare miestnosti', { hours: 6 }, internal.room.sweep, {});
export default crons;
