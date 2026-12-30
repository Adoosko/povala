import { cronJobs } from 'convex/server';
import { internal } from './_generated/api';

const crons = cronJobs();
crons.daily('staré kódy z e-mailu', { hourUTC: 2, minuteUTC: 30 }, internal.mail.sweep, {});
export default crons;
