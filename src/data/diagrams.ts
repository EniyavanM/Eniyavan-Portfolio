/**
 * Architecture diagrams as data. Coordinates are in the diagram's own viewBox units.
 * `state: 'planned' | 'experimental'` draws a dashed outline and adds the word to the label,
 * so diagrams never present unbuilt parts as built.
 *
 * TEST DATA: these diagrams describe the draft case studies; confirm them during review.
 */
export type NodeState = 'built' | 'planned' | 'experimental';

export interface DiagramNode {
  id: string;
  label: string;
  sub?: string;
  x: number;
  y: number;
  w?: number;
  h?: number;
  state?: NodeState;
  kind?: 'service' | 'actor' | 'store';
}

export interface DiagramGroup {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  tone?: 'boundary' | 'zone';
}

export interface DiagramEdge {
  from: string;
  to: string;
  label?: string;
  dashed?: boolean;
  /** Manual orthogonal route; first/last points should sit on the node edges. */
  points?: [number, number][];
}

export interface DiagramSpec {
  id: string;
  title: string;
  description: string;
  width: number;
  height: number;
  groups: DiagramGroup[];
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

export const diagrams: Record<string, DiagramSpec> = {
  'aws-infra': {
    id: 'aws-infra',
    title: 'Three-tier web application on AWS',
    description:
      'Users reach an Application Load Balancer in public subnets. It forwards traffic to an Auto Scaling group of EC2 instances running Nginx in private subnets, which talk to an Amazon RDS database in isolated subnets. CloudWatch alarms notify through SNS; uploads to S3 trigger a Lambda function.',
    width: 880,
    height: 520,
    groups: [
      {
        id: 'vpc',
        label: 'VPC · 2 Availability Zones',
        x: 150,
        y: 20,
        w: 560,
        h: 480,
        tone: 'boundary',
      },
      { id: 'pub', label: 'Public subnets', x: 168, y: 56, w: 150, h: 426 },
      { id: 'app', label: 'Private app subnets', x: 336, y: 56, w: 178, h: 426 },
      { id: 'data', label: 'Private data subnets', x: 532, y: 56, w: 160, h: 426 },
    ],
    nodes: [
      { id: 'users', label: 'Users', sub: 'HTTPS', x: 20, y: 230, w: 104, kind: 'actor' },
      { id: 'alb', label: 'Load balancer', sub: 'ALB', x: 183, y: 230, w: 120 },
      {
        id: 'asg',
        label: 'Auto Scaling group',
        sub: 'EC2 · Nginx',
        x: 351,
        y: 200,
        w: 148,
        h: 116,
      },
      { id: 'rds', label: 'Database', sub: 'Amazon RDS', x: 547, y: 230, w: 130, kind: 'store' },
      { id: 'cw', label: 'Monitoring', sub: 'CloudWatch alarms', x: 735, y: 90, w: 135 },
      { id: 'sns', label: 'Notifications', sub: 'SNS → email', x: 735, y: 200, w: 135 },
      {
        id: 's3',
        label: 'Object storage',
        sub: 'S3 bucket',
        x: 735,
        y: 330,
        w: 135,
        kind: 'store',
      },
      { id: 'lambda', label: 'Event handler', sub: 'Lambda', x: 735, y: 430, w: 135 },
    ],
    edges: [
      { from: 'users', to: 'alb' },
      { from: 'alb', to: 'asg' },
      { from: 'asg', to: 'rds', label: 'SQL' },
      {
        from: 'asg',
        to: 'cw',
        label: 'metrics',
        dashed: true,
        points: [
          [499, 215],
          [716, 215],
          [716, 118],
          [735, 118],
        ],
      },
      { from: 'cw', to: 'sns', label: 'alarm' },
      {
        from: 'asg',
        to: 's3',
        label: 'uploads',
        points: [
          [499, 300],
          [716, 300],
          [716, 358],
          [735, 358],
        ],
      },
      { from: 's3', to: 'lambda', label: 'event' },
    ],
  },

  crowdguard: {
    id: 'crowdguard',
    title: 'CrowdGuard AI processing pipeline',
    description:
      'Recorded video is sampled into frames. A YOLO model detects people, and per-zone counts estimate density. Sequence models for anomaly detection are experimental. The risk policy layer is planned and requires approved venue rules and independently validated severity models before any real use.',
    width: 880,
    height: 360,
    groups: [
      { id: 'ingest', label: 'Ingest', x: 20, y: 30, w: 200, h: 310 },
      { id: 'infer', label: 'Inference', x: 250, y: 30, w: 300, h: 310 },
      {
        id: 'decide',
        label: 'Decision layer · not validated',
        x: 580,
        y: 30,
        w: 280,
        h: 310,
        tone: 'boundary',
      },
    ],
    nodes: [
      {
        id: 'video',
        label: 'Video source',
        sub: 'recorded footage',
        x: 40,
        y: 76,
        w: 160,
        kind: 'actor',
      },
      { id: 'frames', label: 'Frame sampler', sub: 'OpenCV', x: 40, y: 230, w: 160 },
      { id: 'yolo', label: 'Person detection', sub: 'YOLO', x: 270, y: 76, w: 260 },
      {
        id: 'count',
        label: 'Counting and density',
        sub: 'per-zone counts',
        x: 270,
        y: 166,
        w: 260,
      },
      {
        id: 'seq',
        label: 'Anomaly research',
        sub: 'GRU / LSTM',
        x: 270,
        y: 256,
        w: 260,
        state: 'experimental',
      },
      {
        id: 'policy',
        label: 'Risk policy',
        sub: 'needs approved venue rules',
        x: 600,
        y: 76,
        w: 240,
        state: 'planned',
      },
      {
        id: 'view',
        label: 'Operator view',
        sub: 'counts + evidence frames',
        x: 600,
        y: 230,
        w: 240,
      },
    ],
    edges: [
      { from: 'video', to: 'frames' },
      {
        from: 'frames',
        to: 'yolo',
        points: [
          [200, 258],
          [235, 258],
          [235, 104],
          [270, 104],
        ],
      },
      { from: 'yolo', to: 'count' },
      { from: 'count', to: 'seq', dashed: true },
      {
        from: 'count',
        to: 'policy',
        dashed: true,
        points: [
          [530, 194],
          [565, 194],
          [565, 104],
          [600, 104],
        ],
      },
      {
        from: 'count',
        to: 'view',
        points: [
          [530, 210],
          [565, 210],
          [565, 258],
          [600, 258],
        ],
      },
    ],
  },

  daymark: {
    id: 'daymark',
    title: 'Daymark application architecture',
    description:
      'A React and TypeScript progressive web app is served as static files from Cloudflare Pages and caches itself with a service worker, keeping data in the browser. A Fastify authentication API with JWTs in HTTP-only cookies, Argon2id password hashing and PostgreSQL user workspaces is planned, not built.',
    width: 880,
    height: 380,
    groups: [
      { id: 'client', label: 'Browser · PWA', x: 20, y: 30, w: 300, h: 330 },
      {
        id: 'server',
        label: 'Backend · design stage',
        x: 580,
        y: 30,
        w: 280,
        h: 330,
        tone: 'boundary',
      },
    ],
    nodes: [
      {
        id: 'ui',
        label: 'React + TypeScript UI',
        sub: 'tasks · food · calendar',
        x: 40,
        y: 76,
        w: 260,
      },
      { id: 'sw', label: 'Service worker', sub: 'offline cache', x: 40, y: 176, w: 260 },
      { id: 'idb', label: 'Local data', sub: 'IndexedDB', x: 40, y: 276, w: 260, kind: 'store' },
      { id: 'pages', label: 'Static hosting', sub: 'Cloudflare Pages', x: 360, y: 186, w: 180 },
      {
        id: 'api',
        label: 'Auth API',
        sub: 'Fastify · Node.js',
        x: 600,
        y: 76,
        w: 240,
        state: 'planned',
      },
      {
        id: 'session',
        label: 'Sessions',
        sub: 'JWT in HTTP-only cookie',
        x: 600,
        y: 176,
        w: 240,
        state: 'planned',
      },
      {
        id: 'db',
        label: 'User workspaces',
        sub: 'PostgreSQL · Argon2id',
        x: 600,
        y: 276,
        w: 240,
        state: 'planned',
        kind: 'store',
      },
    ],
    edges: [
      {
        from: 'pages',
        to: 'ui',
        label: 'serves app',
        points: [
          [450, 186],
          [450, 120],
          [300, 120],
        ],
      },
      { from: 'ui', to: 'sw' },
      { from: 'sw', to: 'idb' },
      {
        from: 'ui',
        to: 'api',
        label: 'HTTPS',
        dashed: true,
        points: [
          [300, 92],
          [600, 92],
        ],
      },
      { from: 'api', to: 'session', dashed: true },
      { from: 'session', to: 'db', dashed: true },
    ],
  },
};
