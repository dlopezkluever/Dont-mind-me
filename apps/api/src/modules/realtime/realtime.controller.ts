import { Controller, Get, Sse } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Observable, Subject, interval, map, merge } from 'rxjs';
import { OrgId } from '../../common/decorators/org-id.decorator';

interface NamedEvent<T> {
  id?: string;
  event?: string;
  data: T;
}

// Per-organization event buses
const orgStreams = new Map<string, Subject<NamedEvent<any>>>();
function getOrgStream(orgId: string) {
  let s = orgStreams.get(orgId);
  if (!s) {
    s = new Subject<NamedEvent<any>>();
    orgStreams.set(orgId, s);
  }
  return s;
}

@ApiTags('Realtime')
@Controller('realtime')
export class RealtimeController {
  @Get('stream')
  @Sse()
  @ApiOkResponse({ description: 'Server-Sent Events stream' })
  stream(@OrgId() orgId: string | undefined): Observable<NamedEvent<any>> {
    const heartbeats = interval(15000).pipe(map((i) => ({ event: 'heartbeat', data: { i, at: new Date().toISOString() } })));

    if (!orgId) {
      // If no org context, only send heartbeats (no tenant events)
      return heartbeats as unknown as Observable<NamedEvent<any>>;
    }

    const bus$ = getOrgStream(orgId);
    // Merge org-scoped bus with heartbeats for this connection
    return merge(bus$, heartbeats) as unknown as Observable<NamedEvent<any>>;
  }

  static publish<T>(orgId: string, event: string, data: T) {
    const bus = getOrgStream(orgId);
    bus.next({ event, data });
  }
} 
