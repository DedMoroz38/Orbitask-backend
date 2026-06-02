import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Subject, Observable, merge, interval, map } from 'rxjs';
import { MessageEvent } from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto';
import { TaskResponseDto } from './dto/task-response.dto';

const KEEPALIVE_INTERVAL_MS = 30_000;

@Injectable()
export class TasksService {
  private readonly taskSubject = new Subject<TaskResponseDto>();

  getTaskStream(): Observable<MessageEvent> {
    const tasks$ = new Observable<MessageEvent>((subscriber) => {
      const sub = this.taskSubject.subscribe({
        next: (task) =>
          subscriber.next({ type: 'task:created', data: task } as MessageEvent),
        error: (err) => subscriber.error(err),
      });
      return () => sub.unsubscribe();
    });

    // Keepalive: empty data event every 30s so NAT/firewall idle timers don't
    // drop the TCP connection. Swift client drops it (no matching event type).
    const keepalive$ = interval(KEEPALIVE_INTERVAL_MS).pipe(
      map(() => ({ data: '' } as MessageEvent)),
    );

    return merge(tasks$, keepalive$);
  }

  create(dto: CreateTaskDto): TaskResponseDto {
    const task: TaskResponseDto = {
      id: randomUUID(),
      title: dto.title,
      description: dto.description ?? '',
      priority: dto.priority,
      dueDate: dto.dueDate,
      link: dto.link ?? '',
      isCompleted: dto.isCompleted ?? false,
      createdAt: new Date().toISOString(),
    };

    this.taskSubject.next(task);
    return task;
  }
}
