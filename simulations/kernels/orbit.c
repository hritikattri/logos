// Normalized inverse-square acceleration. Sample the Verlet trajectory every third step.
// One instance belongs to one worker. The caller copies the output before another call.
static double points[600][2];
__attribute__((visibility("default"))) double *positions(void) { return &points[0][0]; }
__attribute__((visibility("default"))) int sample(double vx, double vy) {
    double x = 1, y = 0;
    const double dt = 0.008;
    int count = 0;
    for (int i = 0; i < 1800; ++i) {
        double r = __builtin_sqrt(x*x + y*y);
        if (r > 4 || r < 0.08) break;
        if (i % 3 == 0) {
            points[count][0] = x;
            points[count++][1] = y;
        }
        double half = dt / (2*r*r*r);
        vx -= x*half;
        vy -= y*half;
        x += vx*dt;
        y += vy*dt;
        r = __builtin_sqrt(x*x + y*y);
        half = dt / (2*r*r*r);
        vx -= x*half;
        vy -= y*half;
    }
    return count;
}
